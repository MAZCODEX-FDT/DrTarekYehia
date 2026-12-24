<?php

namespace Database\Seeders;

use App\Models\CaseStudy;
use App\Models\Faq;
use App\Models\Menu;
use App\Models\News;
use App\Models\Page;
use App\Models\Post;
use App\Models\Publication;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Testimonial;
use Illuminate\Database\Seeder;

/**
 * Seeds the CMS from database/data/*.json.
 * The same JSON files power the static GitHub Pages preview.
 */
class CmsSeeder extends Seeder
{
    private function data(string $file): array
    {
        return json_decode(file_get_contents(database_path("data/{$file}.json")), true);
    }

    public function run(): void
    {
        foreach ($this->data('settings') as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value]);
        }

        foreach ($this->data('menus') as $key => $items) {
            Menu::updateOrCreate(['key' => $key], ['items' => $items]);
        }

        foreach ($this->data('pages') as $page) {
            Page::updateOrCreate(['slug' => $page['slug']], [
                ...$page,
                'is_system' => in_array($page['slug'], ['home', 'about', 'conditions', 'news', 'articles', 'blog', 'contact']),
            ]);
        }

        foreach ($this->data('services') as $i => $service) {
            Service::updateOrCreate(['slug' => $service['slug']], [...$service, 'sort' => $i]);
        }

        foreach ($this->data('posts') as $i => $post) {
            Post::updateOrCreate(['slug' => $post['slug']], [...$post, 'sort' => $i]);
        }

        if (News::count() === 0) {
            foreach ($this->data('news') as $item) {
                News::create($item);
            }
        }

        if (Publication::count() === 0) {
            foreach ($this->data('publications') as $item) {
                Publication::create($item);
            }
        }

        if (Faq::count() === 0) {
            foreach ($this->data('faqs') as $i => $faq) {
                Faq::create([...$faq, 'sort' => $i]);
            }
        }

        if (Testimonial::count() === 0) {
            foreach ($this->data('testimonials') as $i => $t) {
                Testimonial::create([...$t, 'sort' => $i]);
            }
        }

        if (CaseStudy::count() === 0) {
            foreach ($this->data('cases') as $i => $c) {
                CaseStudy::create([...$c, 'sort' => $i]);
            }
        }
    }
}
