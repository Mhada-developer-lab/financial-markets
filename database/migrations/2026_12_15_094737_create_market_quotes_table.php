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
        Schema::create('market_quotes', function (Blueprint $table) {
            $table->id();
            $table->string('symbol', 20)->unique();
            $table->string('instrument', 120);
            $table->decimal('current_price', 16, 4)->nullable();
            $table->decimal('price_change', 16, 4)->nullable();
            $table->decimal('percent_change', 8, 4)->nullable();
            $table->string('market_status', 20)->default('unavailable');
            $table->string('source_name', 120)->nullable();
            $table->text('source_url')->nullable();
            $table->timestamp('quoted_at')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('market_quotes');
    }
};
