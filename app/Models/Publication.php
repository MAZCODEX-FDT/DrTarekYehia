<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** A research paper by the doctor in a medical journal. Links to PubMed; the text itself is never copied here. */
class Publication extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['published_at' => 'date:Y-m-d', 'is_published' => 'boolean'];

    public function getYearAttribute(): ?string
    {
        return $this->published_at?->format('Y');
    }
}
