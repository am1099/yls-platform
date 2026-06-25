<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            if (! Schema::hasColumn('services', 'pricing_type')) {
                $table->string('pricing_type')->default('fixed')->after('currency')->index();
            }
        });

        Schema::table('tariffs', function (Blueprint $table) {
            if (! Schema::hasColumn('tariffs', 'included_services')) {
                $table->json('included_services')->nullable()->after('duration_hours');
            }
        });

        Schema::table('availability_blocks', function (Blueprint $table) {
            if (! Schema::hasColumn('availability_blocks', 'type')) {
                $table->string('type')->default('unavailable')->after('ends_at')->index();
            }

            if (! Schema::hasColumn('availability_blocks', 'notes')) {
                $table->text('notes')->nullable()->after('reason');
            }
        });
    }

    public function down(): void
    {
        Schema::table('availability_blocks', function (Blueprint $table) {
            if (Schema::hasColumn('availability_blocks', 'notes')) {
                $table->dropColumn('notes');
            }

            if (Schema::hasColumn('availability_blocks', 'type')) {
                $table->dropColumn('type');
            }
        });

        Schema::table('tariffs', function (Blueprint $table) {
            if (Schema::hasColumn('tariffs', 'included_services')) {
                $table->dropColumn('included_services');
            }
        });

        Schema::table('services', function (Blueprint $table) {
            if (Schema::hasColumn('services', 'pricing_type')) {
                $table->dropColumn('pricing_type');
            }
        });
    }
};
