<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\Page;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MenuController extends Controller
{
    public function index()
    {
        foreach (['header', 'footer'] as $key) {
            Menu::firstOrCreate(['key' => $key], ['items' => []]);
        }

        return Inertia::render('admin/menus', [
            'menus' => Menu::all()->pluck('items', 'key'),
            'pages' => Page::get(['slug', 'title']),
        ]);
    }

    public function update(Request $request, string $key)
    {
        $data = $request->validate(['items' => 'present|array']);
        Menu::updateOrCreate(['key' => $key], ['items' => $data['items']]);

        return back()->with('success', 'Menu saved');
    }
}
