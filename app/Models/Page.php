<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['title' => 'array', 'seo_title' => 'array', 'seo_description' => 'array', 'sections' => 'array', 'is_published' => 'boolean', 'is_system' => 'boolean'];
}
