<?php

namespace Tests\Feature;

use App\Models\Menu;
use App\Models\Message;
use App\Models\Page;
use App\Models\Service;
use App\Models\Setting;
use App\Models\User;
use Database\Seeders\CmsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CmsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CmsSeeder::class);
    }

    public function test_public_pages_render_in_both_languages()
    {
        $this->get('/')->assertRedirect('/en');
        foreach (['en', 'ar'] as $lc) {
            foreach (['', '/about', '/conditions', '/conditions/chronic-sinusitis', '/news', '/articles', '/blog', '/contact'] as $path) {
                $this->get("/{$lc}{$path}")->assertOk();
            }
        }
        $this->get('/ar')->assertSee('dir="rtl"', false);
        $this->get('/en/does-not-exist')->assertNotFound();
        $this->get('/en/conditions/unknown')->assertNotFound();
    }

    public function test_contact_form_stores_a_message()
    {
        $this->post('/contact-request', ['name' => 'Patient', 'phone' => '0100', 'locale' => 'ar'])->assertRedirect();
        $this->assertDatabaseHas('messages', ['name' => 'Patient', 'locale' => 'ar']);
        $this->post('/contact-request', [])->assertSessionHasErrors(['name', 'phone']);
    }

    public function test_admin_can_edit_pages_menus_settings_and_collections()
    {
        $this->actingAs(User::factory()->create());
        $home = Page::where('slug', 'home')->first();

        $this->put("/admin/pages/{$home->id}", [
            'title' => ['en' => 'Home', 'ar' => 'الرئيسية'],
            'sections' => [['type' => 'rich_text', 'data' => ['text' => ['en' => 'Hello']]]],
            'is_published' => true,
        ])->assertRedirect();
        $this->assertSame('rich_text', $home->fresh()->sections[0]['type']);

        $this->post('/admin/pages', ['title' => ['en' => 'Second Opinion'], 'sections' => [], 'is_published' => true])->assertRedirect();
        $this->assertDatabaseHas('pages', ['slug' => 'second-opinion']);
        $this->get('/en/second-opinion')->assertOk();
        $this->delete('/admin/pages/'.$home->id)->assertForbidden();

        $this->put('/admin/menus/header', ['items' => [['label' => ['en' => 'Only'], 'url' => '/about']]])->assertRedirect();
        $this->assertSame('Only', Menu::where('key', 'header')->first()->items[0]['label']['en']);

        $this->put('/admin/settings/site', ['value' => ['phone' => '0123']])->assertRedirect();
        $this->assertSame('0123', Setting::where('key', 'site')->first()->value['phone']);

        $this->post('/admin/c/services', ['title' => ['en' => 'Smell Disorders', 'ar' => 'اضطرابات الشم'], 'summary' => ['en' => 'x'], 'area' => 'nose', 'is_published' => true])->assertRedirect();
        $this->assertDatabaseHas('services', ['slug' => 'smell-disorders']);
        $this->get('/en/conditions/smell-disorders')->assertOk();

        $id = Service::where('slug', 'smell-disorders')->value('id');
        $this->delete("/admin/c/services/{$id}")->assertRedirect();
        $this->assertDatabaseMissing('services', ['id' => $id]);
        $this->get('/admin/c/unknown')->assertNotFound();

        $msg = Message::create(['name' => 'A', 'phone' => '1']);
        $this->patch("/admin/messages/{$msg->id}")->assertRedirect();
        $this->assertNotNull($msg->fresh()->read_at);
    }
}
