<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentTestimonial extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_name',
        'course_name',
        'feedback',
        'photo_path',
        'rating',
        'publication_consent',
        'is_approved',
        'is_published',
        'approved_at',
        'approved_by',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'publication_consent' => 'boolean',
            'is_approved' => 'boolean',
            'is_published' => 'boolean',
            'approved_at' => 'datetime',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
