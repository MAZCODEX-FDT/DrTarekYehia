<?php

namespace App\Services;

use App\Models\Integration;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

/** Books visits in the clinic's MazMed account. The key decides which clinic. */
class MazMed
{
    public const TIMEZONE = 'Africa/Cairo';

    /** How many days ahead patients can book, today included. */
    public const DAYS = 14;

    private const AVAILABILITY = 'mazmed.availability';

    private const DOCTOR = 'mazmed.doctor';

    private ?array $config = null;

    public function connected(): bool
    {
        return filled($this->config()['key'] ?? null);
    }

    public function chosenDoctorId(): ?int
    {
        return $this->config()['doctor_id'] ?? null;
    }

    /** Save a key once MazMed accepts it. */
    public function connect(string $key): void
    {
        $this->doctors($key);
        $this->store(['key' => $key, 'doctor_id' => null]);
    }

    public function chooseDoctor(?int $id): void
    {
        $this->store(['doctor_id' => $id] + $this->config());
    }

    public function disconnect(): void
    {
        Integration::where('name', 'mazmed')->delete();
        $this->forget();
    }

    /** @return list<array{id: int, name: string}> */
    public function doctors(?string $key = null): array
    {
        $doctors = $this->send(fn () => $this->http($key)->get('doctors'))->json('data') ?? [];

        return array_map(fn ($d) => [
            'id' => (int) $d['id'],
            'name' => trim(($d['first_name'] ?? '').' '.($d['last_name'] ?? '')),
        ], $doctors);
    }

    /**
     * Days with at least one free time, soonest first.
     *
     * @return list<array{date: string, slots: list<string>}>
     */
    public function availability(): array
    {
        $days = Cache::remember(self::AVAILABILITY, 60, fn () => $this->fetchAvailability());

        // Times that passed while the list was cached.
        $now = Carbon::now(self::TIMEZONE);
        $days = array_map(fn ($day) => ['date' => $day['date'], 'slots' => array_values(array_filter(
            $day['slots'],
            fn ($slot) => Carbon::parse($day['date'].' '.trim(explode('-', $slot)[0]), self::TIMEZONE)->gt($now),
        ))], $days);

        return array_values(array_filter($days, fn ($day) => $day['slots'] !== []));
    }

    /** @param array{name: string, phone: string, email?: ?string, gender: string, date: string, slot: string, notes?: ?string} $visit */
    public function book(array $visit): void
    {
        $doctor = $this->doctorId() ?? throw new MazMedException('no_doctor');

        $patient = $this->send(fn () => $this->http()->post('patients', array_filter([
            'name' => $visit['name'],
            'phone' => $visit['phone'],
            'email' => $visit['email'] ?? null,
            'gender' => $visit['gender'],
        ])))->json('data.id');

        try {
            $this->send(fn () => $this->http()->post('appointments', array_filter([
                'patient_id' => $patient,
                'doctor_id' => $doctor,
                'date' => $visit['date'],
                'slot' => $visit['slot'],
                'notes' => $visit['notes'] ?? null,
            ])));
        } finally {
            Cache::forget(self::AVAILABILITY);
        }
    }

    private function fetchAvailability(): array
    {
        if (! $doctor = $this->doctorId()) {
            return [];
        }

        $today = Carbon::now(self::TIMEZONE)->startOfDay();
        $dates = array_map(fn ($i) => $today->copy()->addDays($i)->toDateString(), range(0, self::DAYS - 1));
        $days = [];

        // A few at a time: MazMed runs on the same shared server as this site.
        foreach (array_chunk($dates, 4) as $chunk) {
            $responses = Http::pool(fn (Pool $pool) => array_map(
                fn ($date) => $this->configure($pool->as($date))->get("doctors/{$doctor}/slots", ['date' => $date]),
                $chunk,
            ));
            foreach ($chunk as $date) {
                $response = $this->send(fn () => $responses[$date]);
                $days[] = ['date' => $date, 'slots' => $response->json('data.slots') ?? []];
            }
        }

        return $days;
    }

    /** The doctor picked in the dashboard, or the clinic's only doctor. */
    private function doctorId(): ?int
    {
        if ($id = $this->chosenDoctorId()) {
            return $id;
        }

        // 0 stands for "none or several", so that answer is cached too.
        return Cache::remember(self::DOCTOR, 60, function () {
            $doctors = $this->doctors();

            return count($doctors) === 1 ? $doctors[0]['id'] : 0;
        }) ?: null;
    }

    private function http(?string $key = null): PendingRequest
    {
        return $this->configure(Http::createPendingRequest(), $key);
    }

    private function configure(PendingRequest $request, ?string $key = null): PendingRequest
    {
        return $request->baseUrl(config('services.mazmed.url'))
            ->withToken($key ?? $this->config()['key'] ?? '')
            ->acceptJson()
            ->connectTimeout(5)
            ->timeout(12);
    }

    /** @param callable(): mixed $call */
    private function send(callable $call): Response
    {
        try {
            $response = $call();
        } catch (ConnectionException $e) {
            throw new MazMedException('unreachable', $e->getMessage());
        }

        // A pool hands back the exception instead of throwing it.
        if (! $response instanceof Response) {
            throw new MazMedException('unreachable', $response instanceof \Throwable ? $response->getMessage() : '');
        }

        if ($response->failed()) {
            throw new MazMedException(
                $response->json('error.code') ?? 'http_'.$response->status(),
                (string) $response->json('error.message'),
                $response->status(),
            );
        }

        return $response;
    }

    private function config(): array
    {
        return $this->config ??= Integration::firstWhere('name', 'mazmed')?->config ?? [];
    }

    private function store(array $config): void
    {
        Integration::updateOrCreate(['name' => 'mazmed'], ['config' => $config]);
        $this->forget();
    }

    private function forget(): void
    {
        $this->config = null;
        Cache::forget(self::AVAILABILITY);
        Cache::forget(self::DOCTOR);
    }
}
