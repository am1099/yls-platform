<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('customers')) {
            Schema::create('customers', function (Blueprint $table) {
                $table->id();
                $table->uuid('uuid')->unique();
                $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
                $table->string('name');
                $table->string('email');
                $table->string('phone')->nullable();
                $table->string('locale', 5)->default('en');
                $table->timestamps();

                $table->unique(['tenant_id', 'email']);
                $table->index(['tenant_id', 'created_at']);
            });
        }

        Schema::table('bookings', function (Blueprint $table) {
            if (! Schema::hasColumn('bookings', 'customer_id')) {
                $table->foreignId('customer_id')
                    ->nullable()
                    ->after('yacht_id')
                    ->constrained()
                    ->nullOnDelete();
            }

            if (! Schema::hasColumn('bookings', 'tariff_id')) {
                $table->foreignId('tariff_id')
                    ->nullable()
                    ->after('ends_at')
                    ->constrained()
                    ->nullOnDelete();
            }

            if (! Schema::hasColumn('bookings', 'customer_message')) {
                $table->text('customer_message')->nullable()->after('currency');
            }

            if (! Schema::hasColumn('bookings', 'admin_note')) {
                $table->text('admin_note')->nullable()->after('customer_message');
            }

            if (! Schema::hasColumn('bookings', 'rejected_at')) {
                $table->timestamp('rejected_at')->nullable()->after('approved_at');
            }

            if (! Schema::hasColumn('bookings', 'status_changed_at')) {
                $table->timestamp('status_changed_at')->nullable()->after('cancelled_at');
            }
        });

        if (! Schema::hasTable('booking_addons')) {
            Schema::create('booking_addons', function (Blueprint $table) {
                $table->id();
                $table->uuid('uuid')->unique();
                $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
                $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
                $table->foreignId('service_id')->nullable()->constrained()->nullOnDelete();
                $table->string('name');
                $table->decimal('unit_price', 10, 2)->default(0);
                $table->unsignedInteger('quantity')->default(1);
                $table->decimal('total', 10, 2)->default(0);
                $table->string('currency', 3)->default('EUR');
                $table->json('metadata')->nullable();
                $table->timestamps();

                $table->index(['tenant_id', 'booking_id']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_addons');

        Schema::table('bookings', function (Blueprint $table) {
            if (Schema::hasColumn('bookings', 'status_changed_at')) {
                $table->dropColumn('status_changed_at');
            }

            if (Schema::hasColumn('bookings', 'rejected_at')) {
                $table->dropColumn('rejected_at');
            }

            if (Schema::hasColumn('bookings', 'admin_note')) {
                $table->dropColumn('admin_note');
            }

            if (Schema::hasColumn('bookings', 'customer_message')) {
                $table->dropColumn('customer_message');
            }

            if (Schema::hasColumn('bookings', 'tariff_id')) {
                $table->dropConstrainedForeignId('tariff_id');
            }

            if (Schema::hasColumn('bookings', 'customer_id')) {
                $table->dropConstrainedForeignId('customer_id');
            }
        });

        Schema::dropIfExists('customers');
    }
};
