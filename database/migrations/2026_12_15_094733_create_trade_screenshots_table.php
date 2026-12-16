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
        Schema::create('trade_screenshots', function (Blueprint $table) {
            $table->id();
            $table->string('title', 160);
            $table->string('instrument', 80);
            $table->date('trade_date');
            $table->text('result_summary');
            $table->text('analysis');
            $table->string('image_path');
            $table->text('verification_reference');
            $table->boolean('is_verified')->default(false);
            $table->boolean('is_published')->default(false);
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['is_verified', 'is_published', 'trade_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('trade_screenshots');
    }
};
