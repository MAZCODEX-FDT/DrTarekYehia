<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class MediaController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/media', ['items' => self::library()]);
    }

    /** JSON list used by the image and PDF pickers. */
    public function list()
    {
        return response()->json(self::library());
    }

    public function store(Request $request)
    {
        $request->validate(['files' => 'required|array', 'files.*' => 'file|mimes:jpg,jpeg,png,webp,gif,svg,mp4,pdf|max:20480']);

        foreach ($request->file('files') as $file) {
            $path = $file->store('media', 'public');
            Media::create([
                'name' => $file->getClientOriginalName(),
                'path' => $path,
                'url' => Storage::url($path),
                'mime' => $file->getClientMimeType(),
                'size' => $file->getSize(),
            ]);
        }

        return back()->with('success', 'Uploaded');
    }

    public function destroy(Media $media)
    {
        Storage::disk('public')->delete($media->path);
        $media->delete();

        return back()->with('success', 'Deleted');
    }

    /** Uploaded files plus the bundled site images in public/images. */
    public static function library(): array
    {
        $uploads = Media::latest()->get()->map(fn ($m) => ['id' => $m->id, 'name' => $m->name, 'url' => $m->url, 'size' => $m->size, 'uploaded' => true]);

        $bundled = collect(File::allFiles(public_path('images')))
            ->map(fn ($f) => ['id' => null, 'name' => $f->getFilename(), 'url' => '/images/'.str_replace('\\', '/', $f->getRelativePathname()), 'size' => $f->getSize(), 'uploaded' => false])
            ->sortBy('url')->values();

        return [...$uploads, ...$bundled];
    }
}
