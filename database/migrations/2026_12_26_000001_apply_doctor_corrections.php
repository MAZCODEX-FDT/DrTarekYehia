<?php

use App\Support\ContentUpgrades\DoctorCorrections;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** News items can now hold a full text with its own page, like articles do. */
    public function up(): void
    {
        Schema::table('news', function (Blueprint $table) {
            $table->string('slug')->nullable()->unique();
            $table->json('body')->nullable();
        });

        DoctorCorrections::run();
    }

    /** The corrected words stay: only the new columns are removed. */
    public function down(): void
    {
        Schema::table('news', fn (Blueprint $table) => $table->dropUnique(['slug']));
        Schema::table('news', fn (Blueprint $table) => $table->dropColumn(['slug', 'body']));
    }
};
