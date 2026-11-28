<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Course extends Model
{
    protected $fillable = ['name', 'cluster', 'created_by'];

    /** Data resmi dari dataset, bukan tambahan pengguna. */
    public function scopeOfficial(Builder $query): void
    {
        $query->whereNull('created_by');
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_courses');
    }
}
