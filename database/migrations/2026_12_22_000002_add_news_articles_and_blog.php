<?php

use App\Support\ContentUpgrades\NewsArticlesBlog;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('news', function (Blueprint $table) {
            $table->id();
            $table->string('category')->default('press');
            $table->json('title');
            $table->string('source')->nullable();
            $table->json('excerpt')->nullable();
            $table->string('image')->nullable();
            $table->json('gallery')->nullable();
            $table->text('url')->nullable();
            $table->string('file')->nullable();
            $table->date('published_at')->nullable();
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::table('posts', function (Blueprint $table) {
            $table->string('kind')->default('blog')->index();
            $table->string('source')->nullable();
            $table->text('url')->nullable();
            $table->string('file')->nullable();
        });

        NewsArticlesBlog::run();
    }

    public function down(): void
    {
        Schema::dropIfExists('news');
        Schema::table('posts', fn (Blueprint $table) => $table->dropIndex(['kind']));
        Schema::table('posts', fn (Blueprint $table) => $table->dropColumn(['kind', 'source', 'url', 'file']));
    }
};
