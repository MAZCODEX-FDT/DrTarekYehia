<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Message;
use Inertia\Inertia;

class MessageController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/messages', ['messages' => Message::latest()->paginate(30)]);
    }

    public function update(Message $message)
    {
        $message->update(['read_at' => $message->read_at ? null : now()]);

        return back();
    }

    public function destroy(Message $message)
    {
        $message->delete();

        return back()->with('success', 'Deleted');
    }
}
