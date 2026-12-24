<?php

use App\Models\Publication;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('publications', function (Blueprint $table) {
            $table->id();
            $table->text('title');
            $table->text('authors')->nullable();
            $table->string('journal')->nullable();
            $table->string('citation')->nullable();
            $table->text('url')->nullable();
            $table->date('published_at')->nullable();
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        // The live site is never seeded again, so its papers are added here. A fresh install gets them from the seeder.
        if (DB::table('pages')->exists()) {
            foreach (json_decode(file_get_contents(database_path('data/publications.json')), true) as $item) {
                Publication::create($item);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('publications');
    }
};
