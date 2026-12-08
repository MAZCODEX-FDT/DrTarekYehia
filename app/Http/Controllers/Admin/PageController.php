<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class PageController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/pages/index', [
            'pages' => Page::orderByDesc('is_system')->orderBy('slug')->get(['id', 'slug', 'title', 'is_published', 'is_system', 'updated_at']),
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/pages/edit', ['page' => null]);
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        $data['slug'] = Str::slug(($data['slug'] ?? null) ?: ($data['title']['en'] ?? 'page'));
        abort_if(Page::where('slug', $data['slug'])->exists(), 422, 'A page with this URL already exists.');
        $page = Page::create($data);

        return to_route('admin.pages.edit', $page)->with('success', 'Page created');
    }

    public function edit(Page $page)
    {
        return Inertia::render('admin/pages/edit', ['page' => $page]);
    }

    public function update(Request $request, Page $page)
    {
        $data = $this->validated($request, $page);
        if ($page->is_system) {
            unset($data['slug']);
        }
        $page->update($data);

        return back()->with('success', 'Page saved');
    }

    public function destroy(Page $page)
    {
        abort_if($page->is_system, 403, 'System pages cannot be deleted.');
        $page->delete();

        return to_route('admin.pages.index')->with('success', 'Page deleted');
    }

    private function validated(Request $request, ?Page $page = null): array
    {
        return $request->validate([
            'slug' => 'nullable|string|max:120|unique:pages,slug'.($page ? ','.$page->id : ''),
            'title' => 'required|array',
            'title.en' => 'required|string',
            'title.ar' => 'nullable|string',
            'seo_title' => 'nullable|array',
            'seo_description' => 'nullable|array',
            'sections' => 'present|array',
            'is_published' => 'boolean',
        ]);
    }
}
