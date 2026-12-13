<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** One line in an investor's activity feed. */
class InvestorEvent extends Model
{
    protected $fillable = ['investor_id', 'type', 'title', 'detail', 'created_at'];
}
