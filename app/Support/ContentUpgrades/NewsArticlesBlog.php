<?php

namespace App\Support\ContentUpgrades;

use Illuminate\Support\Facades\DB;

/**
 * One-off upgrade of a site that already has content (the seeder must never run again there):
 * splits Insights into Articles and Blog, adds News, and rewrites the Arabic in Egyptian.
 * Text is replaced only where it still equals the original, so dashboard edits are kept.
 */
class NewsArticlesBlog
{
    private const NEWS = ['label' => ['en' => 'News', 'ar' => 'الأخبار'], 'url' => '/news'];

    private const ARTICLES = ['label' => ['en' => 'Articles', 'ar' => 'مقالات طبية'], 'url' => '/articles'];

    private const BLOG = ['label' => ['en' => 'Blog', 'ar' => 'المدونة'], 'url' => '/blog'];

    /** JSON columns that hold visible text. */
    private const TEXT = [
        'settings' => ['value'],
        'menus' => ['items'],
        'pages' => ['title', 'seo_title', 'seo_description', 'sections'],
        'services' => ['title', 'summary', 'symptoms', 'treatments'],
        'posts' => ['title', 'excerpt', 'body'],
        'faqs' => ['question', 'answer'],
        'cases' => ['title', 'caption'],
    ];

    public static function run(): void
    {
        // A fresh install has no content yet: the seeder fills it with the new version.
        if (! DB::table('pages')->exists()) {
            return;
        }

        DB::transaction(function () {
            DB::table('posts')->where('slug', 'saving-the-voice-supracricoid-laryngectomy')->update(['kind' => 'article']);
            self::menus();
            self::pages();
            self::news();
            self::text();
        });
    }

    private static function menus(): void
    {
        foreach (DB::table('menus')->get() as $menu) {
            $items = json_decode($menu->items, true) ?? [];
            $items = $menu->key === 'header' ? self::header($items) : self::footer($items);
            DB::table('menus')->where('id', $menu->id)->update(['items' => self::encode($items)]);
        }
    }

    private static function header(array $items): array
    {
        $urls = array_column($items, 'url');
        $technology = array_search('/technology', $urls, true);
        $specialties = array_search('/specialties', $urls, true);

        // Technology moves under Specialties so the longer menu still fits on a laptop.
        if ($technology !== false && $specialties !== false && empty($items[$technology]['children'])) {
            $items[$specialties]['children'][] = $items[$technology];
            unset($items[$technology]);
        }

        $out = [];
        $added = false;
        foreach ($items as $item) {
            if (($item['url'] ?? '') === '/insights') {
                array_push($out, self::NEWS, self::ARTICLES, self::BLOG);
                $added = true;

                continue;
            }
            $item['children'] = self::renameInsights($item['children'] ?? []);
            $out[] = $item;
        }

        return $added ? $out : [...$out, self::NEWS, self::ARTICLES, self::BLOG];
    }

    private static function footer(array $columns): array
    {
        foreach ($columns as $i => $column) {
            $children = [];
            foreach (self::renameInsights($column['children'] ?? []) as $link) {
                $children[] = $link;
                if (($link['url'] ?? '') === '/media') {
                    array_push($children, self::NEWS, self::ARTICLES);
                }
            }
            $columns[$i]['children'] = $children;
        }

        return $columns;
    }

    private static function renameInsights(array $links): array
    {
        return array_map(fn ($link) => ($link['url'] ?? '') === '/insights' ? self::BLOG : $link, $links);
    }

    private static function pages(): void
    {
        foreach (json_decode(file_get_contents(database_path('data/upgrades/2026_12_22_pages.json')), true) as $page) {
            $row = [
                'title' => self::encode($page['title']),
                'seo_title' => self::encode($page['seo_title']),
                'seo_description' => self::encode($page['seo_description']),
                'sections' => self::encode($page['sections']),
                'is_published' => true,
                'is_system' => true,
                'updated_at' => now(),
            ];
            $existing = DB::table('pages')->where('slug', $page['slug']);
            if ($existing->exists()) {
                $existing->update(['is_system' => true]);
            } elseif ($page['slug'] === 'blog' && DB::table('pages')->where('slug', 'insights')->exists()) {
                DB::table('pages')->where('slug', 'insights')->update(['slug' => 'blog', ...$row]);
            } else {
                DB::table('pages')->insert(['slug' => $page['slug'], 'created_at' => now(), ...$row]);
            }
        }
    }

    private static function news(): void
    {
        foreach (json_decode(file_get_contents(database_path('data/news.json')), true) as $item) {
            // Items with a full text came later: DoctorCorrections adds them, with the columns they need.
            if (isset($item['body'])) {
                continue;
            }
            DB::table('news')->insert([
                ...$item,
                'title' => self::encode($item['title']),
                'excerpt' => self::encode($item['excerpt']),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    private static function text(): void
    {
        $map = json_decode(file_get_contents(database_path('data/upgrades/2026_12_22_text.json')), true);

        foreach (self::TEXT as $table => $columns) {
            foreach (DB::table($table)->get() as $row) {
                $changes = [];
                foreach ($columns as $column) {
                    $value = json_decode($row->$column ?? 'null', true);
                    $new = self::replace($value, $map);
                    if ($new !== $value) {
                        $changes[$column] = self::encode($new);
                    }
                }
                if ($changes) {
                    DB::table($table)->where('id', $row->id)->update($changes);
                }
            }
        }
    }

    private static function replace(mixed $value, array $map): mixed
    {
        return match (true) {
            is_array($value) => array_map(fn ($v) => self::replace($v, $map), $value),
            is_string($value) => $map[$value] ?? $value,
            default => $value,
        };
    }

    private static function encode(mixed $value): string
    {
        return json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}
