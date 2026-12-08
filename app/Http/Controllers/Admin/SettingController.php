<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SettingController extends Controller
{
    public const GROUPS = ['site', 'header', 'footer', 'seo'];

    public function edit(string $group = 'site')
    {
        abort_unless(in_array($group, self::GROUPS), 404);

        return Inertia::render('admin/settings', [
            'group' => $group,
            'value' => Setting::where('key', $group)->value('value') ?? (object) [],
        ]);
    }

    public function update(Request $request, string $group)
    {
        abort_unless(in_array($group, self::GROUPS), 404);
        $data = $request->validate(['value' => 'required|array']);
        Setting::updateOrCreate(['key' => $group], ['value' => $data['value']]);

        return back()->with('success', 'Settings saved');
    }
}
