<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['id', 'cat', 'name', 'tag', 'place', 'invest', 'value', 'progress', 'target', 'months', 'img', 'status', 'finished_at', 'sort'];

    protected function casts(): array
    {
        return [
            'invest' => 'integer',
            'value' => 'integer',
            'progress' => 'integer',
            'target' => 'float',
            'months' => 'integer',
            'finished_at' => 'datetime',
        ];
    }

    public function commitments(): HasMany
    {
        return $this->hasMany(Commitment::class);
    }

    public function scopeActive(Builder $q): void
    {
        $q->where('status', 'active');
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /** Active projects first, then realized ones, newest finished first. */
    public static function forClient(): array
    {
        return static::query()
            ->orderByRaw("status = 'active' desc")
            ->orderByRaw('finished_at is null')
            ->orderByDesc('finished_at')
            ->orderBy('sort')
            ->get()
            ->map->toClient()
            ->all();
    }

    public function toClient(): array
    {
        return $this->only(['id', 'cat', 'name', 'tag', 'place', 'invest', 'value', 'progress', 'target', 'months', 'img', 'status']);
    }
}
