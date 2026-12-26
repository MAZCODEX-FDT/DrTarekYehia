<?php

namespace App\Support\ContentUpgrades;

use Illuminate\Support\Facades\DB;

/**
 * One-off upgrade with the doctor's corrections of 26 December 2026: "Prof. Dr." instead of "Prof.",
 * "Johns Hopkins" without "Fellowship", his chair at Assiut University, his earlier home hero photo,
 * and the laryngectomy article moved to News.
 * Phrases are replaced wherever they appear, so the rest of a text edited in the dashboard is kept.
 */
class DoctorCorrections
{
    private const MOVED = 'saving-the-voice-supracricoid-laryngectomy';

    /** Research papers are left out: their titles stay as published. */
    private const TEXT = [
        'settings' => ['value'],
        'menus' => ['items'],
        'pages' => ['title', 'seo_title', 'seo_description', 'sections'],
        'services' => ['title', 'summary', 'symptoms', 'treatments'],
        'posts' => ['title', 'excerpt', 'body'],
        'news' => ['title', 'excerpt', 'body'],
        'faqs' => ['question', 'answer'],
        'testimonials' => ['author', 'quote'],
        'cases' => ['title', 'caption'],
    ];

    private const PHRASES = [
        'Johns Hopkins Fellowship' => 'Johns Hopkins',
        'Post-Doctoral Fellow, Johns Hopkins' => 'Johns Hopkins',
        'International fellowships: Johns Hopkins' => 'International credentials: Johns Hopkins',
        'Professor of ENT surgery, Johns Hopkins post-doctoral fellow and Fellow' => 'Professor of ENT at Assiut University, Johns Hopkins-trained, and Fellow',
        'completed a post-doctoral fellowship in Otolaryngology' => 'trained in Otolaryngology',
        'Prof. Tarek Yehia earned his doctorate' => "Prof. Dr. Tarek Yehia Farrag is a professor in the Department of Otolaryngology (ENT) at the Faculty of Medicine, Assiut University, and holds the rank of professor in the distinguished scholars category.\n\nHe earned his doctorate",
        'زمالة جونز هوبكنز' => 'جونز هوبكنز',
        'زميل ما بعد الدكتوراة، جونز هوبكنز' => 'جونز هوبكنز',
        'زمالتان دوليتان: جونز هوبكنز' => 'مؤهلين دوليين: جونز هوبكنز',
        'أستاذ جراحة الأنف والأذن والحنجرة، زميل جونز هوبكنز وزميل' => 'أستاذ جراحة الأنف والأذن والحنجرة بجامعة أسيوط، تدرّب في جونز هوبكنز، وزميل',
        'زميل جامعة جونز هوبكنز' => 'تدرّب في جامعة جونز هوبكنز',
        'زميل جونز هوبكنز' => 'تدرّب في جونز هوبكنز',
        'وكمّل زمالة ما بعد الدكتوراة في جراحة' => 'واتدرّب على جراحة',
        'أ.د. طارق يحيى حاصل على الدكتوراة' => "أ.د. طارق يحيى فرج هو أستاذ بقسم الأنف والأذن والحنجرة في كلية الطب بجامعة أسيوط، وقد حصل على درجة أستاذ من فئة العلماء المتميزين.\n\nوحاصل على الدكتوراة",
    ];

    /** Whole texts, replaced only while they still equal the original. */
    private const EXACT = [
        'MD, PhD, MSc, MBA. Consultant of ENT, Head & Neck, Skull Base and Facial Plastic Surgery.' => 'Professor of ENT, Faculty of Medicine, Assiut University. MD, PhD, MSc, MBA. Consultant of ENT, Head & Neck, Skull Base and Facial Plastic Surgery.',
        'دكتوراة جراحة الأنف والأذن والحنجرة - جامعة القاهرة. استشاري جراحة ومناظير قاع الجمجمة والرأس والرقبة وتشوهات وتجميل الوجه.' => 'أستاذ بقسم الأنف والأذن والحنجرة، كلية الطب، جامعة أسيوط. دكتوراة جراحة الأنف والأذن والحنجرة - جامعة القاهرة. استشاري جراحة ومناظير قاع الجمجمة والرأس والرقبة وتشوهات وتجميل الوجه.',
        'د. طارق في *الإعلام*' => 'أ.د. طارق في *الإعلام*',
    ];

    private const CHAIR = [
        'year' => 'Assiut',
        'title' => ['en' => 'Professor of ENT', 'ar' => 'أستاذ الأنف والأذن والحنجرة'],
        'text' => [
            'en' => 'Faculty of Medicine, Assiut University. Rank of professor in the distinguished scholars category.',
            'ar' => 'كلية الطب، جامعة أسيوط. درجة أستاذ من فئة العلماء المتميزين.',
        ],
        'image' => '/images/doctor/conference.jpg',
    ];

    public static function run(): void
    {
        DB::transaction(function () {
            self::moveArticleToNews();

            foreach (self::TEXT as $table => $columns) {
                foreach (DB::table($table)->get() as $row) {
                    $changes = [];
                    foreach ($columns as $column) {
                        $value = json_decode($row->$column ?? 'null', true);
                        $new = self::text($value);
                        if ($column === 'sections') {
                            $new = self::sections($new ?? []);
                        }
                        if ($new !== $value) {
                            $changes[$column] = json_encode($new, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
                        }
                    }
                    if ($changes) {
                        DB::table($table)->where('id', $row->id)->update($changes);
                    }
                }
            }
        });
    }

    public static function text(mixed $value): mixed
    {
        return match (true) {
            is_array($value) => array_map(self::text(...), $value),
            is_string($value) => preg_replace('/\bProf\. (?!Dr\b)/', 'Prof. Dr. ', strtr(self::EXACT[$value] ?? $value, self::PHRASES)),
            default => $value,
        };
    }

    /** The parts of a page that change by more than their words. */
    public static function sections(array $sections): array
    {
        return array_map(function (array $section) {
            $data = $section['data'] ?? [];
            $items = $data['items'] ?? [];

            if ($section['type'] === 'hero' && ($data['image'] ?? '') === '/images/doctor/portrait-cutout.webp') {
                $section['data'] = [...$data, 'image' => '/images/doctor/portrait.jpg', 'cutout' => false];
            }

            if (in_array($section['type'], ['timeline', 'marquee'], true) && $items && ! str_contains(json_encode($items), 'Assiut')) {
                if ($section['type'] === 'marquee') {
                    array_unshift($items, ['label' => ['en' => 'Assiut University', 'ar' => 'جامعة أسيوط']]);
                } else {
                    // This photo was taken at Assiut University's ENT conference, so it goes with the chair.
                    foreach ($items as $i => $item) {
                        if (($item['image'] ?? '') === self::CHAIR['image']) {
                            $items[$i]['image'] = '/images/surgery/microscope-2.jpg';
                        }
                    }
                    array_unshift($items, self::CHAIR);
                }
                $section['data']['items'] = $items;
            }

            return $section;
        }, $sections);
    }

    private static function moveArticleToNews(): void
    {
        $post = DB::table('posts')->where('slug', self::MOVED)->first();
        if (! $post || DB::table('news')->where('slug', self::MOVED)->exists()) {
            return;
        }

        DB::table('news')->insert([
            'slug' => $post->slug,
            'category' => 'press',
            'title' => $post->title,
            'source' => $post->source,
            'excerpt' => $post->excerpt,
            'body' => $post->body,
            'image' => $post->cover,
            'url' => $post->url,
            'file' => $post->file,
            'published_at' => $post->published_at,
            'is_published' => $post->is_published,
            'created_at' => $post->created_at,
            'updated_at' => now(),
        ]);
        DB::table('posts')->where('id', $post->id)->delete();
    }
}
