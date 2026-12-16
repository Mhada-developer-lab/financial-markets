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
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 20)->nullable()->unique()->after('email');
            $table->string('role', 20)->default('student')->after('phone');
            $table->string('membership_type', 20)->default('free')->after('role');
            $table->timestamp('membership_expires_at')->nullable()->after('membership_type');
            $table->string('account_status', 20)->default('active')->after('membership_expires_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['phone']);
            $table->dropColumn([
                'phone',
                'role',
                'membership_type',
                'membership_expires_at',
                'account_status',
            ]);
        });
    }
};
