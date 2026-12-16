<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MarketQuote extends Model
{
    use HasFactory;

    protected $fillable = [
        'symbol',
        'instrument',
        'current_price',
        'price_change',
        'percent_change',
        'market_status',
        'source_name',
        'source_url',
        'quoted_at',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'current_price' => 'decimal:4',
            'price_change' => 'decimal:4',
            'percent_change' => 'decimal:4',
            'quoted_at' => 'datetime',
        ];
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
