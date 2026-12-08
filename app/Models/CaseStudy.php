<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** A before & after result. */
class CaseStudy extends Model
{
    protected $table = 'cases';

    protected $guarded = ['id'];

    protected $casts = ['title' => 'array', 'caption' => 'array', 'consent' => 'boolean', 'is_published' => 'boolean'];
}
