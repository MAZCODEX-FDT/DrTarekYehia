<?php

namespace Tests\Feature;

use App\Models\CaseStudy;
use App\Support\SiteContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CasesTest extends TestCase
{
    use RefreshDatabase;

    public function test_before_after_cases_only_reach_the_site_with_consent(): void
    {
        $this->seed();
        CaseStudy::query()->delete();
        CaseStudy::create(['category' => 'rhinoplasty', 'title' => ['en' => 'With consent', 'ar' => 'x'], 'consent' => true, 'is_published' => true]);
        CaseStudy::create(['category' => 'rhinoplasty', 'title' => ['en' => 'No consent', 'ar' => 'x'], 'consent' => false, 'is_published' => true]);
        CaseStudy::create(['category' => 'facial', 'title' => ['en' => 'Unpublished', 'ar' => 'x'], 'consent' => true, 'is_published' => false]);

        $titles = collect(SiteContent::bundle()['cases'])->pluck('title.en')->all();

        $this->assertSame(['With consent'], $titles);
    }
}
