<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use App\Models\Media;
use App\Models\Message;
use App\Models\Page;
use App\Models\Post;
use App\Models\Service;
use App\Models\Testimonial;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke()
    {
        return Inertia::render('admin/dashboard', [
            'counts' => [
                'pages' => Page::count(),
                'services' => Service::count(),
                'posts' => Post::count(),
                'faqs' => Faq::count(),
                'testimonials' => Testimonial::count(),
                'media' => Media::count(),
                'unread' => Message::whereNull('read_at')->count(),
            ],
            'messages' => Message::latest()->take(5)->get(),
            'recent' => collect([
                ...Page::latest('updated_at')->take(4)->get()->map(fn ($p) => ['type' => 'Page', 'title' => $p->title['en'] ?? $p->slug, 'href' => "/admin/pages/{$p->id}/edit", 'updated_at' => $p->updated_at]),
                ...Service::latest('updated_at')->take(4)->get()->map(fn ($s) => ['type' => 'Condition', 'title' => $s->title['en'] ?? $s->slug, 'href' => '/admin/c/services', 'updated_at' => $s->updated_at]),
                ...Post::latest('updated_at')->take(4)->get()->map(fn ($s) => ['type' => 'Article', 'title' => $s->title['en'] ?? $s->slug, 'href' => '/admin/c/posts', 'updated_at' => $s->updated_at]),
            ])->sortByDesc('updated_at')->take(6)->values(),
        ]);
    }
}
