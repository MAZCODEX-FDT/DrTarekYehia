<?php

use App\Models\CaseStudy;
use App\Support\SiteContent;

test('before & after cases only reach the site with consent', function () {
    $this->seed();
    CaseStudy::create(['category' => 'rhinoplasty', 'title' => ['en' => 'With consent', 'ar' => 'x'], 'consent' => true, 'is_published' => true]);
    CaseStudy::create(['category' => 'rhinoplasty', 'title' => ['en' => 'No consent', 'ar' => 'x'], 'consent' => false, 'is_published' => true]);
    CaseStudy::create(['category' => 'facial', 'title' => ['en' => 'Unpublished', 'ar' => 'x'], 'consent' => true, 'is_published' => false]);

    $titles = collect(SiteContent::bundle()['cases'])->pluck('title.en')->all();

    expect($titles)->toBe(['With consent']);
});
