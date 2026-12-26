<?php

namespace Tests\Feature;

use App\Models\News;
use App\Models\Page;
use App\Models\Post;
use App\Models\Setting;
use App\Models\User;
use App\Support\ContentUpgrades\NewsArticlesBlog;
use App\Support\SiteContent;
use Database\Seeders\CmsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class NewsArticlesBlogTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CmsSeeder::class);
        $this->actingAs(User::factory()->create());
    }

    public function test_news_can_be_a_link_a_pdf_or_photos()
    {
        $this->post('/admin/c/news', ['category' => 'interview', 'title' => ['ar' => 'لقاء'], 'url' => 'www.youtube.com/watch?v=dQw4w9WgXcQ', 'is_published' => true])->assertSessionHasNoErrors();
        $this->post('/admin/c/news', ['category' => 'press', 'title' => ['en' => 'Feature'], 'file' => '/storage/media/a.pdf', 'is_published' => true])->assertSessionHasNoErrors();
        $this->post('/admin/c/news', ['category' => 'event', 'title' => ['en' => 'Talk'], 'gallery' => [['src' => '/images/a.jpg']], 'is_published' => false])->assertSessionHasNoErrors();

        $this->assertDatabaseHas('news', ['url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
        $titles = SiteContent::bundle()['news']->pluck('title');
        $this->assertTrue($titles->contains(['ar' => 'لقاء']));
        $this->assertFalse($titles->contains(['en' => 'Talk']));
    }

    public function test_news_rejects_unsafe_links_and_empty_items()
    {
        $count = News::count();
        foreach (['javascript:alert(1)', 'data:text/html,x', 'not a link'] as $url) {
            $this->post('/admin/c/news', ['title' => ['en' => 'X'], 'url' => $url])->assertSessionHasErrors('url');
        }
        $this->post('/admin/c/news', ['title' => ['en' => 'X'], 'file' => 'javascript:alert(1)'])->assertSessionHasErrors('file');
        $this->post('/admin/c/news', ['title' => ['en' => 'X']])->assertSessionHasErrors('url');
        $this->post('/admin/c/news', ['url' => 'https://example.com'])->assertSessionHasErrors('title.en');
        $this->assertSame($count, News::count());
    }

    public function test_pdfs_can_be_uploaded()
    {
        Storage::fake('public');
        $this->post('/admin/media', ['files' => [UploadedFile::fake()->create('paper.pdf', 50, 'application/pdf')]])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('media', ['name' => 'paper.pdf']);
    }

    public function test_articles_and_blog_are_separate()
    {
        $this->post('/admin/c/articles', ['title' => ['en' => 'Neck study'], 'url' => 'https://doi.org/10.1/x', 'is_published' => true])->assertSessionHasNoErrors();
        $this->post('/admin/c/blog', ['title' => ['en' => 'Ear tips'], 'is_published' => true])->assertSessionHasNoErrors();

        $this->assertDatabaseHas('posts', ['slug' => 'neck-study', 'kind' => 'article']);
        $this->assertDatabaseHas('posts', ['slug' => 'ear-tips', 'kind' => 'blog']);
        $this->get('/en/articles/neck-study')->assertOk();
        $this->get('/en/blog/neck-study')->assertNotFound();
        $this->get('/en/blog/ear-tips')->assertOk();

        $article = Post::where('slug', 'neck-study')->first();
        $this->put("/admin/c/blog/{$article->id}", ['title' => ['en' => 'Hijack']])->assertNotFound();
        $this->delete("/admin/c/blog/{$article->id}")->assertNotFound();
    }

    public function test_old_insights_links_redirect()
    {
        $this->get('/ar/insights')->assertRedirect('/ar/blog');
        $this->get('/en/insights/snoring-is-not-just-noise')->assertRedirect('/en/blog/snoring-is-not-just-noise');
        $this->get('/en/insights/saving-the-voice-supracricoid-laryngectomy')->assertRedirect('/en/news/saving-the-voice-supracricoid-laryngectomy');
        $this->get('/en/insights/unknown')->assertRedirect('/en/blog');
    }

    public function test_upgrade_keeps_text_edited_in_the_dashboard()
    {
        News::query()->delete();
        Page::whereIn('slug', ['news', 'articles'])->delete();
        Page::where('slug', 'blog')->update(['slug' => 'insights']);
        $site = Setting::where('key', 'site')->first();
        $site->update(['value' => [...$site->value, 'hours_test' => ['ar' => 'بموعد مسبق'], 'edited' => ['ar' => 'نص كتبته العيادة']]]);

        NewsArticlesBlog::run();

        $value = $site->fresh()->value;
        $this->assertSame('بميعاد سابق', $value['hours_test']['ar']);
        $this->assertSame('نص كتبته العيادة', $value['edited']['ar']);
        $this->assertSame(4, News::count());
        $this->assertSame(3, Page::whereIn('slug', ['news', 'articles', 'blog'])->count());
        $this->assertFalse(Page::where('slug', 'insights')->exists());
    }

    public function test_new_home_portrait_replaces_only_the_original_photo()
    {
        $migration = require database_path('migrations/2026_12_22_000004_use_cutout_portrait_in_home_hero.php');
        $hero = fn () => collect(Page::where('slug', 'home')->first()->sections)->firstWhere('type', 'hero')['data'];

        (require database_path('migrations/2026_12_26_000002_use_enhanced_doctor_portrait.php'))->down();
        $migration->down();
        $this->assertSame('/images/doctor/portrait.jpg', $hero()['image']);
        $migration->up();
        $this->assertSame('/images/doctor/portrait-cutout.webp', $hero()['image']);
        $this->assertTrue($hero()['cutout']);
        $this->assertFileExists(public_path($hero()['image']));

        $home = Page::where('slug', 'home')->first();
        $home->update(['sections' => array_map(fn ($s) => $s['type'] === 'hero' ? [...$s, 'data' => [...$s['data'], 'image' => '/storage/media/own.jpg', 'cutout' => false]] : $s, $home->sections)]);
        $migration->up();
        $this->assertSame('/storage/media/own.jpg', $hero()['image']);
        $this->assertFalse($hero()['cutout']);
    }

    public function test_new_section_images_replace_only_the_original_photos()
    {
        $migration = require database_path('migrations/2026_12_22_000005_use_new_section_images.php');
        $seeded = Page::orderBy('id')->pluck('sections', 'id')->all();
        $cards = fn () => collect(Page::where('slug', 'home')->first()->sections)->firstWhere('type', 'specialties')['data']['items'];

        $migration->down();
        $this->assertSame('/images/surgery/operating-room.jpg', $cards()[0]['image']);
        $migration->up();
        $this->assertSame($seeded, Page::orderBy('id')->pluck('sections', 'id')->all());
        foreach ($cards() as $card) {
            $this->assertFileExists(public_path($card['image']));
        }

        $home = Page::where('slug', 'home')->first();
        $home->update(['sections' => array_map(function ($s) {
            if ($s['type'] === 'specialties') {
                $s['data']['items'][0]['image'] = '/storage/media/own.jpg';
            }

            return $s;
        }, $home->sections)]);
        $migration->up();
        $this->assertSame('/storage/media/own.jpg', $cards()[0]['image']);
    }
}
