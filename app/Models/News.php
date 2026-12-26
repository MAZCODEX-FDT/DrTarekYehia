<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Media coverage: press articles, interviews, podcasts, talks and awards. */
class News extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['title' => 'array', 'excerpt' => 'array', 'body' => 'array', 'gallery' => 'array', 'published_at' => 'date:Y-m-d', 'is_published' => 'boolean'];
}
