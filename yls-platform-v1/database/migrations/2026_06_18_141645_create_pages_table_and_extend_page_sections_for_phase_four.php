<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->string('slug');
            $table->json('title');
            $table->string('status')->default('draft')->index();
            $table->timestamps();

            $table->unique(['tenant_id', 'slug']);
            $table->index(['tenant_id', 'status']);
        });

        Schema::table('page_sections', function (Blueprint $table) {
            if (! Schema::hasColumn('page_sections', 'page_id')) {
                $table->foreignId('page_id')
                    ->nullable()
                    ->after('tenant_id')
                    ->constrained('pages')
                    ->nullOnDelete();
            }

            if (! Schema::hasColumn('page_sections', 'enabled')) {
                $table->boolean('enabled')->default(true)->after('sort_order')->index();
            }

            if (! Schema::hasColumn('page_sections', 'settings')) {
                $table->json('settings')->nullable()->after('content');
            }
        });
    }

    public function down(): void
    {
        Schema::table('page_sections', function (Blueprint $table) {
            if (Schema::hasColumn('page_sections', 'settings')) {
                $table->dropColumn('settings');
            }

            if (Schema::hasColumn('page_sections', 'enabled')) {
                $table->dropColumn('enabled');
            }

            if (Schema::hasColumn('page_sections', 'page_id')) {
                $table->dropConstrainedForeignId('page_id');
            }
        });

        Schema::dropIfExists('pages');
    }
};
