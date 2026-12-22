<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\MazMed;
use App\Services\MazMedException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class BookingController extends Controller
{
    public function edit(MazMed $mazmed)
    {
        $doctors = [];
        $days = 0;
        $error = null;

        if ($mazmed->connected()) {
            try {
                $doctors = $mazmed->doctors();
                $days = count($mazmed->availability());
            } catch (MazMedException $e) {
                $error = $this->explain($e);
            }
        }

        // The key itself is never sent back to the browser.
        return Inertia::render('admin/booking', [
            'connected' => $mazmed->connected(),
            'doctors' => $doctors,
            'doctorId' => $mazmed->chosenDoctorId(),
            'openDays' => $days,
            'daysAhead' => MazMed::DAYS,
            'error' => $error,
        ]);
    }

    public function connect(Request $request, MazMed $mazmed)
    {
        $data = $request->validate(['key' => ['required', 'string', 'max:200', 'regex:/^mzk_\S+$/']], [
            'key.regex' => 'A MazMed key starts with mzk_. Copy the whole key.',
        ]);

        try {
            $mazmed->connect($data['key']);
        } catch (MazMedException $e) {
            throw ValidationException::withMessages(['key' => $this->explain($e)]);
        }

        return back()->with('success', 'Connected');
    }

    public function doctor(Request $request, MazMed $mazmed)
    {
        abort_unless($mazmed->connected(), 409);
        $data = $request->validate(['doctor_id' => 'required|integer']);
        $mazmed->chooseDoctor((int) $data['doctor_id']);

        return back()->with('success', 'Saved');
    }

    public function disconnect(MazMed $mazmed)
    {
        $mazmed->disconnect();

        return back()->with('success', 'Disconnected');
    }

    private function explain(MazMedException $e): string
    {
        return match ($e->status) {
            401 => 'MazMed does not recognise this key. It may have been revoked.',
            403 => 'MazMed refused this key. Check that the API module is on and that the key can read doctors, read and write appointments, and write patients.',
            default => 'MazMed could not be reached. Try again in a minute.',
        };
    }
}
