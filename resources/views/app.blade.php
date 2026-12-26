@php
    $locale = $locale ?? 'en';
    $isSite = ($page['component'] ?? '') === 'site';
    $isLocalized = $isSite || ($page['component'] ?? '') === 'auth/choose';
@endphp
<!DOCTYPE html>
<html lang="{{ $isLocalized ? $locale : str_replace('_', '-', app()->getLocale()) }}" dir="{{ $isLocalized && $locale === 'ar' ? 'rtl' : 'ltr' }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#003a75">

        <title @unless($isSite) inertia @endunless>{{ $meta['title'] ?? config('app.name', 'Laravel') }}</title>
        @isset($meta)
            <meta name="description" content="{{ $meta['description'] }}">
            <meta property="og:title" content="{{ $meta['title'] }}">
            <meta property="og:description" content="{{ $meta['description'] }}">
            <meta property="og:image" content="{{ url('/images/doctor/portrait-enhanced.jpg') }}">
            <meta property="og:type" content="website">
            <link rel="alternate" hreflang="en" href="{{ url(preg_replace('#^/(en|ar)#', '/en', request()->getPathInfo())) }}">
            <link rel="alternate" hreflang="ar" href="{{ url(preg_replace('#^/(en|ar)#', '/ar', request()->getPathInfo())) }}">
        @endisset
        <link rel="icon" type="image/png" href="/favicon.png">

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Readex+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
