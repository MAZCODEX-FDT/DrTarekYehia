<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['author' => 'array', 'quote' => 'array', 'is_published' => 'boolean'];
}
