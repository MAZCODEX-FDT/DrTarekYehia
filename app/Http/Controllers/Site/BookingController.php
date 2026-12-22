<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Services\MazMed;
use App\Services\MazMedException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class BookingController extends Controller
{
    public function availability(MazMed $mazmed)
    {
        if (! $mazmed->connected()) {
            return response()->json(['days' => []]);
        }

        try {
            return response()->json(['days' => $mazmed->availability()]);
        } catch (MazMedException $e) {
            report($e);

            // The page falls back to the "request an appointment" form.
            return response()->json(['days' => []]);
        }
    }

    public function store(Request $request, MazMed $mazmed)
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'phone' => 'required|string|max:30',
            'email' => 'nullable|email|max:120',
            'gender' => 'required|in:male,female',
            'subject' => 'nullable|string|max:160',
            'message' => 'nullable|string|max:800',
            'locale' => 'nullable|in:en,ar',
            'date' => 'required|date_format:Y-m-d',
            'slot' => 'required|string|max:30',
        ]);

        $notes = implode("\n", array_filter([$data['subject'] ?? null, $data['message'] ?? null]));

        try {
            $mazmed->book(['notes' => $notes] + $data);
            $booked = true;
        } catch (MazMedException $e) {
            if ($e->isRefusal()) {
                throw ValidationException::withMessages(
                    $e->reason === 'invalid_phone' ? ['phone' => 'invalid_phone'] : ['slot' => 'unavailable']
                );
            }
            // Never lose a patient: keep it as a request the clinic can confirm by phone.
            report($e);
            $booked = false;
        }

        $when = "{$data['date']}, {$data['slot']}";
        Message::create([
            'name' => $data['name'],
            'phone' => $data['phone'],
            'email' => $data['email'] ?? null,
            'subject' => $data['subject'] ?? null,
            'message' => trim(($booked
                ? "Booked in MazMed: {$when}"
                : "NOT confirmed in MazMed, please check there and call the patient. Asked for: {$when}")
                ."\n".($data['message'] ?? '')),
            'locale' => $data['locale'] ?? 'en',
        ]);

        return back()->with('booking', $booked ? 'booked' : 'requested');
    }
}
