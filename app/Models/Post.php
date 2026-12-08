<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['title' => 'array', 'excerpt' => 'array', 'body' => 'array', 'published_at' => 'date:Y-m-d', 'is_published' => 'boolean'];
}
