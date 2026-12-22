<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Integration extends Model
{
    protected $guarded = ['id'];

    protected $hidden = ['config'];

    protected $casts = ['config' => 'encrypted:array'];
}
