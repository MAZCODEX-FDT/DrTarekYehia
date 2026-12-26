<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const OLD = '/images/doctor/portrait.jpg';

    private const ENHANCED = '/images/doctor/portrait-enhanced.jpg';

    /** The same photo in better quality, under a new name so browsers don't keep showing the old one. */
    public function up(): void
    {
        $this->swap(self::OLD, self::ENHANCED);
    }

    public function down(): void
    {
        $this->swap(self::ENHANCED, self::OLD);
    }

    private function swap(string $from, string $to): void
    {
        foreach (['pages' => 'sections', 'settings' => 'value'] as $table => $column) {
            foreach (DB::table($table)->get(['id', $column]) as $row) {
                $value = json_decode($row->$column ?? 'null', true);
                if (! is_array($value)) {
                    continue;
                }

                $new = $value;
                array_walk_recursive($new, function (&$item) use ($from, $to) {
                    $item = $item === $from ? $to : $item;
                });

                if ($new !== $value) {
                    DB::table($table)->where('id', $row->id)->update([
                        $column => json_encode($new, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    ]);
                }
            }
        }
    }
};
