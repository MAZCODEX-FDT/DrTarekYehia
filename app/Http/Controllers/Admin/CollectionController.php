<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CaseStudy;
use App\Models\Faq;
use App\Models\News;
use App\Models\Post;
use App\Models\Publication;
use App\Models\Service;
use App\Models\Testimonial;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * One controller for all simple content collections.
 * Field definitions live in resources/js/admin/collections.ts.
 */
class CollectionController extends Controller
{
    private const MODELS = [
        'services' => Service::class,
        'news' => News::class,
        'articles' => Post::class,
        'publications' => Publication::class,
        'blog' => Post::class,
        'faqs' => Faq::class,
        'testimonials' => Testimonial::class,
        'cases' => CaseStudy::class,
    ];

    private const FIELDS = [
        'services' => ['slug', 'area', 'title', 'summary', 'symptoms', 'treatments', 'image', 'featured', 'is_published', 'sort'],
        'news' => ['slug', 'category', 'title', 'source', 'excerpt', 'body', 'image', 'gallery', 'url', 'file', 'published_at', 'is_published'],
        'articles' => ['slug', 'title', 'excerpt', 'body', 'cover', 'source', 'url', 'file', 'published_at', 'is_published'],
        'publications' => ['title', 'authors', 'journal', 'citation', 'url', 'published_at', 'is_published'],
        'blog' => ['slug', 'title', 'excerpt', 'body', 'cover', 'published_at', 'is_published'],
        'faqs' => ['question', 'answer', 'is_published', 'sort'],
        'testimonials' => ['author', 'quote', 'image', 'is_published', 'sort'],
        'cases' => ['category', 'title', 'caption', 'before_image', 'after_image', 'consent', 'is_published', 'sort'],
    ];

    /** Articles and blog posts share the posts table. */
    private const KINDS = ['articles' => 'article', 'blog' => 'blog'];

    private function query(string $collection): Builder
    {
        $query = $this->model($collection)::query();

        return isset(self::KINDS[$collection]) ? $query->where('kind', self::KINDS[$collection]) : $query;
    }

    private function model(string $collection): string
    {
        abort_unless(isset(self::MODELS[$collection]), 404);

        return self::MODELS[$collection];
    }

    public function index(string $collection)
    {
        $query = $this->query($collection);
        in_array('published_at', self::FIELDS[$collection]) ? $query->orderByDesc('published_at') : $query->orderBy('sort');

        return Inertia::render('admin/collection', [
            'collection' => $collection,
            'items' => $query->get(),
        ]);
    }

    public function store(Request $request, string $collection)
    {
        $model = $this->model($collection);
        $kind = isset(self::KINDS[$collection]) ? ['kind' => self::KINDS[$collection]] : [];
        $model::create([...$this->payload($request, $collection), ...$kind]);

        return back()->with('success', 'Created');
    }

    public function update(Request $request, string $collection, int $id)
    {
        $item = $this->query($collection)->findOrFail($id);
        $item->update($this->payload($request, $collection, $id));

        return back()->with('success', 'Saved');
    }

    public function destroy(string $collection, int $id)
    {
        $this->query($collection)->findOrFail($id)->delete();

        return back()->with('success', 'Deleted');
    }

    /** Links and files typed in the dashboard end up in public hrefs, so only web addresses and site files are allowed. */
    private function checkLinks(Request $request, string $collection): void
    {
        if (! in_array('url', self::FIELDS[$collection])) {
            return;
        }

        $url = trim((string) $request->input('url'));
        if ($url !== '' && ! preg_match('#^[a-z][a-z0-9+.-]*:#i', $url)) {
            $url = 'https://'.ltrim($url, '/');
        }
        $request->merge(['url' => $url ?: null]);

        // Research papers keep their original title, so they have one title instead of one per language.
        $title = $collection === 'publications'
            ? ['title' => 'required|string|max:1000', 'published_at' => 'required|date']
            : ['title' => 'array', 'title.en' => 'required_without:title.ar'];

        $request->validate([
            ...$title,
            'url' => 'nullable|url:http,https|max:2000',
            'file' => ['nullable', 'string', 'max:255', 'regex:#^(https?://|/(?!/))#i'],
        ], [
            'url.url' => 'The link must be a full web address, like https://www.youtube.com/watch?v=…',
            'title.required' => 'Please add the title of the paper.',
            'published_at.required' => 'Please add the publication date.',
            'title.en.required_without' => 'Please add a title in English or Arabic.',
        ]);

        if ($collection === 'news' && ! $url && ! $request->input('file') && ! $request->input('image') && ! $request->input('gallery') && ! $this->hasText($request)) {
            throw ValidationException::withMessages(['url' => 'Please add at least one of: a link, a PDF, a photo or a full text.']);
        }
    }

    private function hasText(Request $request): bool
    {
        return array_filter((array) $request->input('body')) !== [];
    }

    private function payload(Request $request, string $collection, ?int $id = null): array
    {
        $this->checkLinks($request, $collection);
        $data = $request->only(self::FIELDS[$collection]);

        // Only news with a full text has its own page, so only that needs an address.
        if ($collection === 'news' && ! $this->hasText($request)) {
            $data['slug'] = null;
        } elseif (in_array('slug', self::FIELDS[$collection])) {
            $data['slug'] = Str::slug($data['slug'] ?? '') ?: Str::slug($data['title']['en'] ?? '') ?: Str::lower(Str::random(8));
            $request->merge(['slug' => $data['slug']]);
            $table = (new (self::MODELS[$collection]))->getTable();
            $request->validate(['slug' => "required|unique:{$table},slug".($id ? ",{$id}" : '')]);
        }

        foreach (['featured', 'is_published', 'consent'] as $flag) {
            if (array_key_exists($flag, $data)) {
                $data[$flag] = (bool) $data[$flag];
            }
        }
        if (array_key_exists('sort', $data)) {
            $data['sort'] = (int) $data['sort'];
        }

        return $data;
    }
}
