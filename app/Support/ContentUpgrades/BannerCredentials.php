<?php

namespace App\Support\ContentUpgrades;

use Illuminate\Support\Facades\DB;

/**
 * One-off upgrade of 28 December 2026: the doctor's title and credentials follow his own banner word for word,
 * and Assiut University is no longer mentioned. The distinguished scholars line uses the wording he sent afterwards.
 * A text is replaced only while it still equals the old one, so dashboard edits are kept.
 */
class BannerCredentials
{
    private const TEXT = [
        // Search descriptions and footer
        'Johns Hopkins-trained ENT, head & neck, skull base and facial plastic surgeon in Dokki, Giza. Endoscopic sinus surgery, voice, thyroid, rhinoplasty and more.' => 'Professor of ENT Surgery and Fellow of Johns Hopkins University, USA, in Dokki, Giza. Endoscopic sinus surgery, voice, thyroid, rhinoplasty and more.',
        'استشاري جراحة الأنف والأذن والحنجرة وقاع الجمجمة وتجميل الوجه، تدرّب في جامعة جونز هوبكنز، في الدقي - الجيزة.' => 'أستاذ جراحة الأنف والأذن والحنجرة، زميل جامعة جونز هوبكنز بالولايات المتحدة الأمريكية، في الدقي - الجيزة.',
        'Professor of ENT at Assiut University, Johns Hopkins-trained, and Fellow of the European Board ORL-HNS.' => 'Professor of ENT Surgery, Distinguished Service Professor, Fellow of Johns Hopkins University, USA, European Board ORL-HNS.',
        'أستاذ جراحة الأنف والأذن والحنجرة بجامعة أسيوط، تدرّب في جونز هوبكنز، وزميل البورد الأوروبي.' => 'أستاذ جراحة الأنف والأذن والحنجرة، أستاذ من فئة "علماء متميزين"، زميل جامعة جونز هوبكنز بالولايات المتحدة الأمريكية، البورد الأوروبي.',
        'Johns Hopkins-trained ENT, head & neck, skull base and facial plastic surgeon, caring for patients in Dokki, Giza.' => 'Professor of ENT Surgery. Consultant in skull base surgery and endoscopy, head and neck, and facial plastic surgery. Fellow of Johns Hopkins University, USA.',
        'استشاري جراحة الأنف والأذن والحنجرة والرأس والرقبة وقاع الجمجمة وتجميل الوجه، تدرّب في جونز هوبكنز، في عيادته في الدقي - الجيزة.' => 'أستاذ جراحة الأنف والأذن والحنجرة. استشاري جراحة ومناظير قاع الجمجمة والرأس والرقبة وتجميل الوجه. زميل جامعة جونز هوبكنز بالولايات المتحدة الأمريكية.',

        // Top of the About page
        'Professor of ENT, Faculty of Medicine, Assiut University. MD, PhD, MSc, MBA. Consultant of ENT, Head & Neck, Skull Base and Facial Plastic Surgery.' => 'Professor of ENT Surgery. MD, PhD, MSc, MBA. Consultant in skull base surgery and endoscopy, head and neck, and facial plastic surgery.',
        'أستاذ بقسم الأنف والأذن والحنجرة، كلية الطب، جامعة أسيوط. دكتوراة جراحة الأنف والأذن والحنجرة - جامعة القاهرة. استشاري جراحة ومناظير قاع الجمجمة والرأس والرقبة وتشوهات وتجميل الوجه.' => 'أستاذ جراحة الأنف والأذن والحنجرة. دكتوراه جراحة الأنف والأذن والحنجرة (كلية طب قصر العيني - جامعة القاهرة). استشاري جراحة ومناظير قاع الجمجمة والرأس والرقبة وتجميل الوجه.',
    ];

    /** The first two paragraphs of the biography; the rest of it stays. */
    private const BIO = [
        "Prof. Dr. Tarek Yehia Farrag is a professor in the Department of Otolaryngology (ENT) at the Faculty of Medicine, Assiut University, and holds the rank of professor in the distinguished scholars category.\n\nHe earned his doctorate in ENT surgery at Cairo University and trained in Otolaryngology-Head & Neck Surgery at the Johns Hopkins School of Medicine in the United States." => "Prof. Dr. Tarek Yehia is Professor of ENT Surgery and a Distinguished Service Professor.\n\nHe holds a doctorate in ENT surgery (Kasr Al-Ainy Faculty of Medicine, Cairo University). He is a consultant in skull base surgery and endoscopy, head and neck, and facial plastic surgery, a Fellow of Johns Hopkins University, USA, and holds the European Board.",
        "أ.د. طارق يحيى فرج هو أستاذ بقسم الأنف والأذن والحنجرة في كلية الطب بجامعة أسيوط، وقد حصل على درجة أستاذ من فئة العلماء المتميزين.\n\nوحاصل على الدكتوراة في جراحة الأنف والأذن والحنجرة من جامعة القاهرة، واتدرّب على جراحة الأنف والأذن والحنجرة والرأس والرقبة في كلية طب جونز هوبكنز في الولايات المتحدة الأمريكية." => "الأستاذ الدكتور طارق يحيى، أستاذ جراحة الأنف والأذن والحنجرة، أستاذ من فئة \"علماء متميزين\".\n\nدكتوراه جراحة الأنف والأذن والحنجرة (كلية طب قصر العيني - جامعة القاهرة)، استشاري جراحة ومناظير قاع الجمجمة والرأس والرقبة وتجميل الوجه، زميل جامعة جونز هوبكنز بالولايات المتحدة الأمريكية، البورد الأوروبي.",
    ];

    /** Short texts that are only safe to replace inside the credentials timelines. */
    private const TIMELINE = [
        'Assiut' => 'Professor',
        'Professor of ENT' => 'Professor of ENT Surgery',
        'أستاذ الأنف والأذن والحنجرة' => 'أستاذ جراحة الأنف والأذن والحنجرة',
        'Faculty of Medicine, Assiut University. Rank of professor in the distinguished scholars category.' => 'Distinguished Service Professor',
        'كلية الطب، جامعة أسيوط. درجة أستاذ من فئة العلماء المتميزين.' => 'أستاذ من فئة "علماء متميزين"',
        // The photo from Assiut University's conference
        '/images/doctor/conference.jpg' => '/images/doctor/portrait-enhanced.jpg',
        'دكتوراة جراحة الأنف والأذن والحنجرة' => 'دكتوراه جراحة الأنف والأذن والحنجرة',
        'Cairo University' => 'Kasr Al-Ainy Faculty of Medicine, Cairo University',
        'جامعة القاهرة' => 'كلية طب قصر العيني - جامعة القاهرة',
        'Johns Hopkins' => 'Fellow of Johns Hopkins University, USA',
        'جونز هوبكنز' => 'زميل جامعة جونز هوبكنز بالولايات المتحدة الأمريكية',
        'Department of Otolaryngology-Head & Neck Surgery, Johns Hopkins School of Medicine, USA.' => 'Department of Otolaryngology-Head & Neck Surgery, Johns Hopkins School of Medicine.',
        'قسم جراحة الأنف والأذن والحنجرة والرأس والرقبة، كلية طب جونز هوبكنز، الولايات المتحدة.' => 'قسم جراحة الأنف والأذن والحنجرة والرأس والرقبة، كلية طب جونز هوبكنز.',
        'Fellow of the European Board' => 'European Board',
        'European Board Fellow' => 'European Board',
        'زميل البورد الأوروبي' => 'البورد الأوروبي',
    ];

    public static function run(): void
    {
        DB::transaction(function () {
            foreach (['settings' => ['value'], 'pages' => ['seo_description', 'sections']] as $table => $columns) {
                foreach (DB::table($table)->get(['id', ...$columns]) as $row) {
                    $changes = [];
                    foreach ($columns as $column) {
                        $value = json_decode($row->$column ?? 'null', true);
                        if (! is_array($value)) {
                            continue;
                        }
                        $new = self::text($column === 'sections' ? self::sections($value) : $value);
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

    private static function text(array $value): array
    {
        array_walk_recursive($value, function (&$text) {
            $text = is_string($text) ? strtr(self::TEXT[$text] ?? $text, self::BIO) : $text;
        });

        return $value;
    }

    private static function sections(array $sections): array
    {
        foreach ($sections as &$section) {
            if ($section['type'] === 'timeline') {
                array_walk_recursive($section['data']['items'], function (&$text) {
                    $text = is_string($text) ? self::TIMELINE[$text] ?? $text : $text;
                });
            }
            if ($section['type'] === 'marquee') {
                $section['data']['items'] = array_values(array_filter(
                    $section['data']['items'] ?? [],
                    fn ($item) => ($item['label']['en'] ?? '') !== 'Assiut University',
                ));
            }
        }

        return $sections;
    }
}
