<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\Page;
use App\Models\Post;
use App\Models\Service;
use App\Models\Setting;
use App\Services\MazMed;
use App\Support\SiteContent;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SiteController extends Controller
{
    public function show(Request $request, string $locale, ?string $path = null)
    {
        app()->setLocale($locale);
        $path = trim((string) $path, '/');

        $response = Inertia::render('site', [
            'locale' => $locale,
            'path' => '/'.$path,
            'bundle' => SiteContent::bundle(),
            'onlineBooking' => app(MazMed::class)->connected(),
        ])->withViewData(['meta' => $this->meta($locale, $path), 'locale' => $locale])->toResponse($request);

        return $this->exists($path) ? $response : $response->setStatusCode(404);
    }

    /** Whether a public path resolves to real content (unknown paths still render the styled 404 view). */
    private function exists(string $path): bool
    {
        $s = $path === '' ? [] : explode('/', $path);

        return match (true) {
            count($s) === 0 => true,
            count($s) === 1 => in_array($s[0], ['conditions', 'insights', 'contact']) || Page::where('slug', $s[0])->where('is_published', true)->exists(),
            count($s) === 2 && $s[0] === 'conditions' => Service::where('slug', $s[1])->where('is_published', true)->exists(),
            count($s) === 2 && $s[0] === 'insights' => Post::where('slug', $s[1])->where('is_published', true)->exists(),
            default => false,
        };
    }

    public function contact(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'phone' => 'required|string|max:40',
            'email' => 'nullable|email|max:120',
            'subject' => 'nullable|string|max:160',
            'message' => 'nullable|string|max:3000',
            'locale' => 'nullable|in:en,ar',
        ]);

        Message::create($data + ['locale' => $data['locale'] ?? 'en']);

        return back()->with('success', 'sent');
    }

    /** Server-side title/description so links shared on WhatsApp/Facebook preview nicely. */
    private function meta(string $locale, string $path): array
    {
        $site = Setting::where('key', 'site')->value('value') ?? [];
        $name = $site['name'][$locale] ?? 'Prof. Dr. Tarek Yehia';
        $segments = $path === '' ? [] : explode('/', $path);
        $title = $name;
        $description = $site['tagline'][$locale] ?? '';

        if (count($segments) === 2 && $segments[0] === 'conditions' && $s = Service::where('slug', $segments[1])->first()) {
            $title = ($s->title[$locale] ?? '').' | '.$name;
            $description = $s->summary[$locale] ?? $description;
        } elseif (count($segments) === 2 && $segments[0] === 'insights' && $p = Post::where('slug', $segments[1])->first()) {
            $title = ($p->title[$locale] ?? '').' | '.$name;
            $description = $p->excerpt[$locale] ?? $description;
        } elseif ($page = Page::where('slug', $segments[0] ?? 'home')->first()) {
            $title = $page->seo_title[$locale] ?? $title;
            $description = $page->seo_description[$locale] ?? $description;
        }

        return ['title' => $title, 'description' => $description];
    }
}
