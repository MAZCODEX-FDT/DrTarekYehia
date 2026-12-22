<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_screen_can_be_rendered()
    {
        $response = $this->get('/login/website');

        $response->assertStatus(200);
    }

    public function test_users_can_authenticate_using_the_login_screen()
    {
        $user = User::factory()->create();

        $response = $this->post('/login/website', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_users_can_not_authenticate_with_invalid_password()
    {
        $user = User::factory()->create();

        $this->post('/login/website', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
    }

    public function test_users_can_logout()
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/logout');

        $this->assertGuest();
        $response->assertRedirect('/');
    }

    public function test_staff_choose_between_mazmed_and_the_website_dashboard()
    {
        $this->get('/login?lang=ar')->assertOk()->assertHeader('X-Robots-Tag', 'noindex')->assertSee('dir="rtl"', false)
            ->assertInertia(fn ($page) => $page->component('auth/choose', false)->where('locale', 'ar')
                ->where('mazmedUrl', 'https://drtarekyehia.mazmed.net/admin')->where('signedIn', false));
        $this->get('/login?lang=en')->assertSee('dir="ltr"', false);
        $this->get('/login?lang[]=x')->assertOk();

        // Someone already signed in to the dashboard still gets the choice.
        $this->actingAs(User::factory()->create())->get('/login')->assertOk()->assertInertia(fn ($page) => $page->where('signedIn', true));
    }
}
