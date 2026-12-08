<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['title' => 'array', 'summary' => 'array', 'symptoms' => 'array', 'treatments' => 'array', 'featured' => 'boolean', 'is_published' => 'boolean'];
}
