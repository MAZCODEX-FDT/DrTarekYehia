<?php

namespace Tests\Feature;

use App\Models\Integration;
use App\Models\Message;
use App\Models\User;
use App\Services\MazMed;
use Database\Seeders\CmsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    private const KEY = 'mzk_abcdefgh_secret';

    private const SLOT = '09:00 AM - 09:30 AM';

    protected function setUp(): void
    {
        parent::setUp();
        Http::preventStrayRequests();
        $this->travelTo('2026-12-22 08:15:00'); // 10:15 in Cairo
    }

    private function connect(?int $doctor = null): void
    {
        Integration::create(['name' => 'mazmed', 'config' => ['key' => self::KEY, 'doctor_id' => $doctor]]);
    }

    private function fakeMazMed(array $overrides = [], array $doctors = [['id' => 7, 'first_name' => 'Tarek', 'last_name' => 'Yehia']]): void
    {
        Http::fake($overrides + [
            '*/doctors/7/slots*' => fn (Request $r) => Http::response(['data' => ['slots' => match ($r['date']) {
                '2026-12-22' => [self::SLOT, '11:00 AM - 11:30 AM'],
                '2026-12-24' => [self::SLOT],
                default => [],
            }]]),
            '*/doctors' => Http::response(['data' => $doctors]),
            '*/patients' => Http::response(['data' => ['id' => 55]], 201),
            '*/appointments' => Http::response(['data' => ['id' => 90]], 201),
        ]);
    }

    private function visit(array $changes = []): array
    {
        return $changes + ['name' => 'Mona', 'phone' => '01000000000', 'gender' => 'female', 'message' => 'Blocked nose',
            'locale' => 'ar', 'date' => '2026-12-24', 'slot' => self::SLOT];
    }

    private static function refusal(string $code)
    {
        return Http::response(['error' => ['code' => $code, 'message' => 'No']], 422);
    }

    public function test_nothing_is_called_before_mazmed_is_connected()
    {
        Http::fake();
        $this->getJson('/booking/availability')->assertExactJson(['days' => []]);
        Http::assertNothingSent();
    }

    public function test_availability_lists_open_days_without_times_that_passed()
    {
        $this->connect();
        $this->fakeMazMed();

        $this->getJson('/booking/availability')->assertExactJson(['days' => [
            ['date' => '2026-12-22', 'slots' => ['11:00 AM - 11:30 AM']],
            ['date' => '2026-12-24', 'slots' => [self::SLOT]],
        ]]);
        Http::assertSent(fn (Request $r) => $r->hasHeader('Authorization', 'Bearer '.self::KEY));

        // The second visitor is served from the cache.
        $this->getJson('/booking/availability')->assertJsonCount(2, 'days');
        Http::assertSentCount(1 + MazMed::DAYS);
    }

    public function test_availability_is_empty_without_a_doctor()
    {
        $this->connect();
        $this->fakeMazMed(doctors: []);
        $this->getJson('/booking/availability')->assertExactJson(['days' => []]);
    }

    public function test_availability_is_empty_when_mazmed_is_down()
    {
        $this->connect(7);
        $this->fakeMazMed(['*/doctors/7/slots*' => Http::failedConnection()]);
        $this->getJson('/booking/availability')->assertOk()->assertExactJson(['days' => []]);
    }

    public function test_a_visit_is_booked_and_copied_to_the_inbox()
    {
        $this->connect();
        $this->fakeMazMed();

        $this->post('/booking', $this->visit())->assertSessionHas('booking', 'booked');

        Http::assertSent(fn (Request $r) => str_ends_with($r->url(), '/patients') && $r['name'] === 'Mona' && $r['gender'] === 'female');
        Http::assertSent(fn (Request $r) => str_ends_with($r->url(), '/appointments')
            && $r['patient_id'] === 55 && $r['doctor_id'] === 7 && $r['date'] === '2026-12-24'
            && $r['slot'] === self::SLOT && $r['notes'] === 'Blocked nose');
        $this->assertStringStartsWith('Booked in MazMed: 2026-12-24', Message::sole()->message);
    }

    public function test_a_taken_time_goes_back_to_the_patient()
    {
        $this->connect(7);
        $this->fakeMazMed(['*/appointments' => self::refusal('not_bookable')]);
        $this->post('/booking', $this->visit())->assertSessionHasErrors(['slot' => 'unavailable']);
        $this->assertSame(0, Message::count());
    }

    public function test_a_bad_phone_goes_back_to_the_patient()
    {
        $this->connect(7);
        $this->fakeMazMed(['*/patients' => self::refusal('invalid_phone')]);
        $this->post('/booking', $this->visit())->assertSessionHasErrors(['phone' => 'invalid_phone']);
        $this->assertSame(0, Message::count());
    }

    public function test_the_patient_is_not_lost_when_mazmed_fails()
    {
        $this->connect(7);
        $this->fakeMazMed(['*/appointments' => Http::response('', 500)]);
        $this->post('/booking', $this->visit())->assertSessionHas('booking', 'requested');
        $this->assertStringStartsWith('NOT confirmed in MazMed', Message::sole()->message);
    }

    public function test_the_key_is_checked_encrypted_and_never_public()
    {
        $this->seed(CmsSeeder::class);
        $this->fakeMazMed();
        $this->post('/admin/booking', ['key' => self::KEY])->assertRedirect('/login/website');

        $this->actingAs(User::factory()->create());
        $this->post('/admin/booking', ['key' => 'nonsense'])->assertSessionHasErrors('key');
        $this->post('/admin/booking', ['key' => self::KEY])->assertSessionHasNoErrors();

        $this->assertStringNotContainsString(self::KEY, DB::table('integrations')->value('config'));
        $this->get('/admin/booking')->assertOk()->assertDontSee(self::KEY)
            ->assertInertia(fn ($page) => $page->where('connected', true)->where('openDays', 2));
        $this->get('/en/contact')->assertDontSee(self::KEY)->assertInertia(fn ($page) => $page->where('onlineBooking', true));

        $this->delete('/admin/booking');
        $this->get('/en/contact')->assertInertia(fn ($page) => $page->where('onlineBooking', false));
    }

    public function test_a_refused_key_is_not_saved()
    {
        Http::fake(['*' => Http::response(['error' => ['code' => 'unauthenticated', 'message' => 'No']], 401)]);
        $this->actingAs(User::factory()->create());
        $this->post('/admin/booking', ['key' => self::KEY])->assertSessionHasErrors('key');
        $this->assertSame(0, Integration::count());
    }

    public function test_a_doctor_is_chosen_when_the_clinic_has_several()
    {
        $this->connect();
        $this->fakeMazMed(doctors: [['id' => 3, 'first_name' => 'A'], ['id' => 7, 'first_name' => 'B']]);
        $this->getJson('/booking/availability')->assertExactJson(['days' => []]);

        $this->actingAs(User::factory()->create())->put('/admin/booking', ['doctor_id' => 7]);
        $this->getJson('/booking/availability')->assertJsonCount(2, 'days');
    }
}
