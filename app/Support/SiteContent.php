<?php

namespace App\Support;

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

/**
 * Builds the content bundle the React site renders.
 * Shape matches resources/js/site/types.ts (and the static preview bundle).
 */
class SiteContent
{
    public static function bundle(): array
    {
        $settings = Setting::all()->pluck('value', 'key');

        return [
            'settings' => $settings,
            'menus' => Menu::all()->pluck('items', 'key'),
            'pages' => Page::where('is_published', true)->get()->keyBy('slug')->map->only(['slug', 'title', 'seo_title', 'seo_description', 'sections']),
            'services' => Service::where('is_published', true)->orderBy('sort')->get()
                ->map->only(['slug', 'area', 'title', 'summary', 'symptoms', 'treatments', 'image', 'featured'])->values(),
            'posts' => Post::where('is_published', true)->orderByDesc('published_at')->get()
                ->map(fn (Post $p) => [...$p->only(['slug', 'kind', 'title', 'excerpt', 'body', 'cover', 'source', 'url', 'file']), 'published_at' => $p->published_at?->format('Y-m-d')])->values(),
            'news' => News::where('is_published', true)->orderByRaw('published_at is null')->orderByDesc('published_at')->orderByDesc('id')->get()
                ->map(fn (News $n) => [...$n->only(['id', 'slug', 'category', 'title', 'source', 'excerpt', 'body', 'image', 'gallery', 'url', 'file']), 'published_at' => $n->published_at?->format('Y-m-d')])->values(),
            'publications' => Publication::where('is_published', true)->orderByDesc('published_at')->orderBy('id')->get()
                ->map->only(['id', 'title', 'authors', 'journal', 'citation', 'url', 'year'])->values(),
            'faqs' => Faq::where('is_published', true)->orderBy('sort')->get()->map->only(['question', 'answer'])->values(),
            // Only cases with confirmed patient consent ever reach the public site.
            'cases' => CaseStudy::where('is_published', true)->where('consent', true)->orderBy('sort')->get()
                ->map->only(['category', 'title', 'caption', 'before_image', 'after_image'])->values(),
            'testimonials' => Testimonial::where('is_published', true)->orderBy('sort')->get()->map->only(['author', 'quote', 'image'])->values(),
        ];
    }
}
