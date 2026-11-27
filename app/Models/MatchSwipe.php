<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MatchSwipe extends Model
{
    protected $fillable = [
        'match_request_id',
        'target_user_id',
        'direction',
        'score',
        'score_breakdown',
    ];

    protected function casts(): array
    {
        return [
            'score_breakdown' => 'array',
        ];
    }

    public function matchRequest(): BelongsTo
    {
        return $this->belongsTo(MatchRequest::class);
    }

    public function targetUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'target_user_id');
    }
}
