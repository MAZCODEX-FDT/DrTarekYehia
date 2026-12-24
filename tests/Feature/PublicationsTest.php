<?php

namespace Tests\Feature;

use App\Models\Publication;
use App\Models\User;
use App\Support\SiteContent;
use Database\Seeders\CmsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicationsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CmsSeeder::class);
        $this->actingAs(User::factory()->create());
    }

    public function test_papers_are_listed_newest_first_and_link_to_pubmed()
    {
        $papers = SiteContent::bundle()['publications'];

        $this->assertCount(20, $papers);
        $this->assertSame('2012', $papers->first()['year']);
        $this->assertSame('2006', $papers->last()['year']);
        $this->assertCount(20, $papers->pluck('url')->unique());
        foreach ($papers as $paper) {
            $this->assertMatchesRegularExpression('#^https://pubmed\.ncbi\.nlm\.nih\.gov/\d+/$#', $paper['url']);
            $this->assertStringContainsString('Farrag T', $paper['authors']);
        }
    }

    public function test_migration_adds_the_papers_to_a_site_that_already_has_content()
    {
        $migration = require database_path('migrations/2026_12_24_000001_create_publications_table.php');
        $migration->down();
        $migration->up();

        $this->assertSame(20, Publication::count());
        $this->assertCount(20, SiteContent::bundle()['publications']);
    }

    public function test_papers_can_be_edited_in_the_dashboard()
    {
        $paper = ['title' => 'A new paper', 'journal' => 'Head & Neck', 'url' => 'pubmed.ncbi.nlm.nih.gov/1/', 'published_at' => '2026-05-01', 'is_published' => true];
        $this->post('/admin/c/publications', $paper)->assertSessionHasNoErrors();
        $this->assertDatabaseHas('publications', ['title' => 'A new paper', 'url' => 'https://pubmed.ncbi.nlm.nih.gov/1/']);
        $this->assertSame('A new paper', SiteContent::bundle()['publications']->first()['title']);

        $id = Publication::where('title', 'A new paper')->value('id');
        $this->put("/admin/c/publications/{$id}", [...$paper, 'is_published' => false])->assertSessionHasNoErrors();
        $this->assertCount(20, SiteContent::bundle()['publications']);
        $this->delete("/admin/c/publications/{$id}");
        $this->assertSame(20, Publication::count());

        $this->post('/admin/c/publications', [...$paper, 'title' => ''])->assertSessionHasErrors('title');
        $this->post('/admin/c/publications', [...$paper, 'url' => 'javascript:alert(1)'])->assertSessionHasErrors('url');
    }
}
