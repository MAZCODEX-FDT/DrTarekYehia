<?php

use App\Support\ContentUpgrades\BannerCredentials;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        BannerCredentials::run();
    }

    /** The corrected words stay. */
    public function down(): void {}
};
