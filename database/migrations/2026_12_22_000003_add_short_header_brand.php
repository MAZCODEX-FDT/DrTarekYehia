<?php

use App\Models\Setting;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /** The full name and specialty line are too long for the header, so it gets its own short version. */
    public function up(): void
    {
        $header = Setting::where('key', 'header')->first();

        $header?->update(['value' => [
            'brand_name' => ['en' => 'Prof. Tarek Yehia', 'ar' => 'أ.د. طارق يحيى'],
            'brand_title' => ['en' => 'ENT & Facial Plastics', 'ar' => 'أنف وأذن وحنجرة'],
            ...$header->value,
        ]]);
    }

    public function down(): void
    {
        $header = Setting::where('key', 'header')->first();

        $header?->update(['value' => collect($header->value)->except(['brand_name', 'brand_title'])->all()]);
    }
};
