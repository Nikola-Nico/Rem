<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Commitment extends Model
{
    protected $fillable = ['investor_id', 'category', 'project_id', 'amount', 'status'];

    protected function casts(): array
    {
        return ['amount' => 'integer'];
    }

    public function investor(): BelongsTo
    {
        return $this->belongsTo(Investor::class)->withTrashed();
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
