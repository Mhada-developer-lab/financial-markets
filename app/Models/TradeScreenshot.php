<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TradeScreenshot extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'instrument',
        'trade_date',
        'result_summary',
        'analysis',
        'image_path',
        'verification_reference',
        'is_verified',
        'is_published',
        'verified_at',
        'verified_by',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'trade_date' => 'date',
            'is_verified' => 'boolean',
            'is_published' => 'boolean',
            'verified_at' => 'datetime',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
