<?php

use App\Models\Page;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    private const CARDS = [
        '/images/surgery/operating-room.jpg' => '/images/specialties/ear.webp',
        '/images/doctor/imaging-review.jpg' => '/images/specialties/nose.webp',
        '/images/surgery/microscope-2.jpg' => '/images/specialties/voice.webp',
        '/images/doctor/scrubs.jpg' => '/images/specialties/head-neck.webp',
        '/images/surgery/feature.jpg' => '/images/specialties/skull-base.webp',
        '/images/doctor/handshake.jpg' => '/images/specialties/facial.webp',
    ];

    private const ROOM = ['/images/surgery/operating-room.jpg' => '/images/surgery/operating-suite.webp'];

    /** Swaps the original specialty and technology photos. Photos chosen in the dashboard are left alone. */
    public function up(): void
    {
        $this->swap(self::CARDS, self::ROOM);
    }

    public function down(): void
    {
        $this->swap(array_flip(self::CARDS), array_flip(self::ROOM));
    }

    private function swap(array $cards, array $room): void
    {
        foreach (Page::all() as $page) {
            $sections = array_map(function (array $section) use ($cards, $room) {
                if ($section['type'] === 'specialties') {
                    foreach ($section['data']['items'] ?? [] as $i => $item) {
                        $image = $item['image'] ?? '';
                        $section['data']['items'][$i]['image'] = $cards[$image] ?? $image;
                    }
                }
                if (in_array($section['type'], ['technology', 'page_hero'], true) && isset($room[$section['data']['image'] ?? ''])) {
                    $section['data']['image'] = $room[$section['data']['image']];
                }

                return $section;
            }, $page->sections ?? []);

            if ($sections !== $page->sections) {
                $page->update(['sections' => $sections]);
            }
        }
    }
};
