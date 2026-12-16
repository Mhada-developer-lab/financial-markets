<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('student_testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('student_name', 120);
            $table->string('course_name', 160);
            $table->text('feedback');
            $table->string('photo_path')->nullable();
            $table->unsignedTinyInteger('rating')->nullable();
            $table->boolean('publication_consent')->default(false);
            $table->boolean('is_approved')->default(false);
            $table->boolean('is_published')->default(false);
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['publication_consent', 'is_approved', 'is_published']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_testimonials');
    }
};
