<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Money paid back to an investor when a project finished. */
class Payout extends Model
{
    protected $fillable = ['investor_id', 'project_id', 'category', 'amount', 'gain', 'approved', 'paid_at'];

    protected function casts(): array
    {
        return ['amount' => 'integer', 'gain' => 'integer', 'approved' => 'boolean', 'paid_at' => 'datetime'];
    }
}
