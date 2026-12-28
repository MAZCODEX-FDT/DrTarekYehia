<?php

namespace Tests\Feature;

use App\Models\News;
use App\Models\Page;
use App\Models\Post;
use App\Models\Setting;
use App\Models\User;
use App\Support\ContentUpgrades\BannerCredentials;
use App\Support\ContentUpgrades\DoctorCorrections;
use App\Support\SiteContent;
use Database\Seeders\CmsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DoctorCorrectionsTest extends TestCase
{
    use RefreshDatabase;

    private const SLUG = 'saving-the-voice-supracricoid-laryngectomy';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CmsSeeder::class);
        $this->actingAs(User::factory()->create());
    }

    private function section(string $page, string $type): array
    {
        return collect(Page::where('slug', $page)->first()->sections)->firstWhere('type', $type)['data'];
    }

    public function test_the_site_uses_the_titles_the_doctor_asked_for()
    {
        $bundle = collect(SiteContent::bundle())->except('publications')->toJson(JSON_UNESCAPED_UNICODE);

        $this->assertDoesNotMatchRegularExpression('/\bProf\. (?!Dr\. )/', $bundle);
        $this->assertDoesNotMatchRegularExpression('/Hopkins Fellowship|زمالة جونز|Assiut|أسيوط|distinguished scholars|العلماء المتميزين/u', $bundle);
        foreach ([
            'أستاذ جراحة الأنف والأذن والحنجرة',
            'دكتوراه جراحة الأنف والأذن والحنجرة (كلية طب قصر العيني - جامعة القاهرة)',
            'أستاذ من فئة \\"علماء متميزين\\"',
            'استشاري جراحة ومناظير قاع الجمجمة والرأس والرقبة وتجميل الوجه',
            'زميل جامعة جونز هوبكنز بالولايات المتحدة الأمريكية',
            'Distinguished Service Professor',
        ] as $line) {
            $this->assertStringContainsString($line, $bundle);
        }
    }

    public function test_the_banner_credentials_change_nothing_on_a_fresh_install()
    {
        $before = json_encode(SiteContent::bundle());
        BannerCredentials::run();
        $this->assertSame($before, json_encode(SiteContent::bundle()));
    }

    public function test_the_banner_credentials_remove_assiut_from_a_live_site_and_keep_dashboard_edits()
    {
        $chair = [
            'year' => 'Assiut',
            'title' => ['en' => 'Professor of ENT', 'ar' => 'أستاذ الأنف والأذن والحنجرة'],
            'text' => ['en' => 'Our own words', 'ar' => 'كلية الطب، جامعة أسيوط. درجة أستاذ من فئة العلماء المتميزين.'],
        ];
        Page::where('slug', 'home')->first()->update(['sections' => [
            ['type' => 'timeline', 'data' => ['items' => [$chair]]],
            ['type' => 'marquee', 'data' => ['items' => [['label' => ['en' => 'Assiut University']], ['label' => ['en' => 'Cairo University']]]]],
        ]]);

        BannerCredentials::run();

        $this->assertSame([
            'year' => 'Professor',
            'title' => ['en' => 'Professor of ENT Surgery', 'ar' => 'أستاذ جراحة الأنف والأذن والحنجرة'],
            'text' => ['en' => 'Our own words', 'ar' => 'أستاذ من فئة "علماء متميزين"'],
        ], $this->section('home', 'timeline')['items'][0]);
        $this->assertSame([['label' => ['en' => 'Cairo University']]], $this->section('home', 'marquee')['items']);
    }

    public function test_the_upgrade_corrects_a_live_site_and_keeps_dashboard_edits()
    {
        News::where('slug', self::SLUG)->delete();
        Post::create(['slug' => self::SLUG, 'kind' => 'article', 'title' => ['en' => 'Edited title'], 'body' => ['en' => 'By Prof. Yehia'], 'cover' => '/images/a.jpg', 'published_at' => '2026-11-20', 'is_published' => true]);
        $header = Setting::where('key', 'header')->first();
        $header->update(['value' => [...$header->value, 'brand_name' => ['en' => 'Prof. Tarek Yehia', 'ar' => 'أ.د. طارق يحيى'], 'note' => 'Prof. Yehia, Johns Hopkins Fellowship, our own words']]);
        $home = Page::where('slug', 'home')->first();
        $chairless = fn ($s) => [...$s, 'data' => [...$s['data'], 'items' => array_slice($s['data']['items'], 1)]];
        $home->update(['sections' => array_map(fn ($s) => match ($s['type']) {
            'hero' => [...$s, 'data' => [...$s['data'], 'image' => '/images/doctor/portrait-cutout.webp', 'cutout' => true]],
            'timeline', 'marquee' => $chairless($s),
            default => $s,
        }, $home->sections)]);

        DoctorCorrections::run();

        $this->assertSame('Prof. Dr. Tarek Yehia', $header->fresh()->value['brand_name']['en']);
        $this->assertSame('Prof. Dr. Yehia, Johns Hopkins, our own words', $header->fresh()->value['note']);
        $this->assertSame('/images/doctor/portrait.jpg', $this->section('home', 'hero')['image']);
        $this->assertFalse($this->section('home', 'hero')['cutout']);
        $this->assertSame('Assiut', $this->section('home', 'timeline')['items'][0]['year']);
        $this->assertSame('Assiut University', $this->section('home', 'marquee')['items'][0]['label']['en']);

        $moved = News::where('slug', self::SLUG)->first();
        $this->assertSame('Edited title', $moved->title['en']);
        $this->assertSame('By Prof. Dr. Yehia', $moved->body['en']);
        $this->assertSame('/images/a.jpg', $moved->image);
        $this->assertFalse(Post::where('slug', self::SLUG)->exists());
    }

    public function test_a_hero_photo_chosen_in_the_dashboard_is_kept()
    {
        $hero = [['type' => 'hero', 'data' => ['image' => '/storage/media/own.jpg', 'cutout' => true]]];
        $this->assertSame($hero, DoctorCorrections::sections($hero));
    }

    public function test_the_moved_article_opens_in_news_and_old_links_redirect()
    {
        $this->assertSame(self::SLUG, SiteContent::bundle()['news']->first()['slug']);
        foreach (['en', 'ar'] as $locale) {
            $this->get("/{$locale}/news/".self::SLUG)->assertOk();
            $this->get("/{$locale}/articles/".self::SLUG)->assertStatus(301)->assertRedirect("/{$locale}/news/".self::SLUG);
        }
        $this->get('/en/news/unknown')->assertNotFound();
        $this->get('/en/articles/unknown')->assertNotFound();

        News::where('slug', self::SLUG)->update(['is_published' => false]);
        $this->get('/en/news/'.self::SLUG)->assertNotFound();
    }

    public function test_only_news_with_a_full_text_gets_its_own_page()
    {
        $this->post('/admin/c/news', ['title' => ['en' => 'Long story'], 'body' => ['en' => 'Text'], 'is_published' => true])->assertSessionHasNoErrors();
        $this->post('/admin/c/news', ['title' => ['en' => 'Just a link'], 'body' => ['en' => null], 'url' => 'https://example.com', 'is_published' => true])->assertSessionHasNoErrors();

        $this->get('/en/news/long-story')->assertOk();
        $this->assertNull(News::where('url', 'https://example.com')->first()->slug);
    }

    public function test_the_enhanced_portrait_replaces_only_the_old_file()
    {
        $migration = require database_path('migrations/2026_12_26_000002_use_enhanced_doctor_portrait.php');
        $enhanced = '/images/doctor/portrait-enhanced.jpg';
        $fresh = json_encode(SiteContent::bundle());

        $migration->down();
        $this->assertSame('/images/doctor/portrait.jpg', $this->section('home', 'hero')['image']);
        $this->assertStringNotContainsString('portrait-enhanced', json_encode(SiteContent::bundle()));

        $migration->up();
        $this->assertSame($enhanced, $this->section('home', 'hero')['image']);
        $this->assertSame($fresh, json_encode(SiteContent::bundle()));
        $this->assertFileExists(public_path($enhanced));
    }
}
