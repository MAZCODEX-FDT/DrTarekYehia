<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class LoginChoiceController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $lang = $request->query('lang');
        $locale = in_array($lang, ['ar', 'en'], true) ? $lang : $request->getPreferredLanguage(['ar', 'en']);

        $response = Inertia::render('auth/choose', [
            'locale' => $locale,
            'mazmedUrl' => config('services.mazmed.login'),
            'signedIn' => $request->user() !== null,
        ])->withViewData(['locale' => $locale])->toResponse($request);
        $response->headers->set('X-Robots-Tag', 'noindex');

        return $response;
    }
}
