<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\CmsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get('/admin')->assertRedirect('/login/website');
    }

    public function test_authenticated_users_can_visit_every_cms_screen()
    {
        $this->seed(CmsSeeder::class);
        $this->actingAs(User::factory()->create());

        foreach (['/admin', '/admin/pages', '/admin/pages/1/edit', '/admin/menus', '/admin/settings/site', '/admin/settings/header', '/admin/settings/footer', '/admin/c/services', '/admin/c/news', '/admin/c/articles', '/admin/c/publications', '/admin/c/blog', '/admin/c/faqs', '/admin/c/testimonials', '/admin/c/cases', '/admin/media', '/admin/messages'] as $url) {
            $this->get($url)->assertOk();
        }
    }
}
