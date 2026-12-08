<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CaseStudy;
use App\Models\Faq;
use App\Models\Post;
use App\Models\Service;
use App\Models\Testimonial;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

/**
 * One controller for all simple content collections.
 * Field definitions live in resources/js/admin/collections.ts.
 */
class CollectionController extends Controller
{
    private const MODELS = [
        'services' => Service::class,
        'posts' => Post::class,
        'faqs' => Faq::class,
        'testimonials' => Testimonial::class,
        'cases' => CaseStudy::class,
    ];

    private const FIELDS = [
        'services' => ['slug', 'area', 'title', 'summary', 'symptoms', 'treatments', 'image', 'featured', 'is_published', 'sort'],
        'posts' => ['slug', 'title', 'excerpt', 'body', 'cover', 'published_at', 'is_published', 'sort'],
        'faqs' => ['question', 'answer', 'is_published', 'sort'],
        'testimonials' => ['author', 'quote', 'image', 'is_published', 'sort'],
        'cases' => ['category', 'title', 'caption', 'before_image', 'after_image', 'consent', 'is_published', 'sort'],
    ];

    private function model(string $collection): string
    {
        abort_unless(isset(self::MODELS[$collection]), 404);

        return self::MODELS[$collection];
    }

    public function index(string $collection)
    {
        $model = $this->model($collection);
        $query = $model::query();
        $collection === 'posts' ? $query->orderByDesc('published_at') : $query->orderBy('sort');

        return Inertia::render('admin/collection', [
            'collection' => $collection,
            'items' => $query->get(),
        ]);
    }

    public function store(Request $request, string $collection)
    {
        $model = $this->model($collection);
        $model::create($this->payload($request, $collection));

        return back()->with('success', 'Created');
    }

    public function update(Request $request, string $collection, int $id)
    {
        $item = $this->model($collection)::findOrFail($id);
        $item->update($this->payload($request, $collection, $id));

        return back()->with('success', 'Saved');
    }

    public function destroy(string $collection, int $id)
    {
        $this->model($collection)::findOrFail($id)->delete();

        return back()->with('success', 'Deleted');
    }

    private function payload(Request $request, string $collection, ?int $id = null): array
    {
        $data = $request->only(self::FIELDS[$collection]);

        if (in_array('slug', self::FIELDS[$collection])) {
            $data['slug'] = Str::slug($data['slug'] ?? '') ?: Str::slug($data['title']['en'] ?? Str::random(6));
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
