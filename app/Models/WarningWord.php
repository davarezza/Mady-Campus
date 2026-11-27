<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WarningWord extends Model
{
    protected $fillable = [
        'word',
        'language',
        'action',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }
}
