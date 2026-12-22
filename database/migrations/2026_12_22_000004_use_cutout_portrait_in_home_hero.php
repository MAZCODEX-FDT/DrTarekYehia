<?php

use App\Models\Page;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    private const PHOTO = '/images/doctor/portrait.jpg';

    private const CUTOUT = '/images/doctor/portrait-cutout.webp';

    /** Swaps the home portrait for the one without a background, unless someone already chose another photo. */
    public function up(): void
    {
        $this->swap(self::PHOTO, self::CUTOUT, true);
    }

    public function down(): void
    {
        $this->swap(self::CUTOUT, self::PHOTO, false);
    }

    private function swap(string $from, string $to, bool $cutout): void
    {
        $home = Page::where('slug', 'home')->first();

        $home?->update(['sections' => array_map(function (array $section) use ($from, $to, $cutout) {
            if ($section['type'] === 'hero' && ($section['data']['image'] ?? null) === $from) {
                $section['data']['image'] = $to;
                $section['data']['cutout'] = $cutout;
            }

            return $section;
        }, $home->sections)]);
    }
};
