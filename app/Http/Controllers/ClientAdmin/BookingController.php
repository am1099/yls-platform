<?php

namespace App\Http\Controllers\ClientAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ClientAdmin\ApproveBookingRequest;
use App\Http\Requests\ClientAdmin\RejectBookingRequest;
use App\Models\Booking;
use App\Models\Tenant;
use App\Services\BookingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(Request $request, Tenant $tenant): Response
    {
        Gate::authorize('viewAny', Booking::class);

        $status = $request->query('status');
        $search = $request->query('search');
        $allowedStatuses = $this->statuses();
        $bookings = Booking::query()
            ->with(['yacht:id,name,slug', 'tariff:id,name,duration_hours'])
            ->when(
                is_string($status) && in_array($status, $allowedStatuses, true),
                fn ($query) => $query->where('status', $status),
            )
            ->when(is_string($search) && $search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query
                        ->where('reference', 'like', "%{$search}%")
                        ->orWhere('customer_name', 'like', "%{$search}%")
                        ->orWhere('customer_email', 'like', "%{$search}%");
                });
            })
            ->latest('created_at')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('client-admin/bookings/index', [
            'tenant' => $this->tenantProp($tenant),
            'filters' => [
                'status' => is_string($status) && in_array($status, $allowedStatuses, true) ? $status : null,
                'search' => is_string($search) ? $search : null,
            ],
            'statuses' => $allowedStatuses,
            'bookings' => [
                'data' => $bookings->getCollection()
                    ->map(fn (Booking $booking): array => $this->bookingListProp($booking))
                    ->all(),
                'links' => $bookings->linkCollection()->toArray(),
                'meta' => [
                    'current_page' => $bookings->currentPage(),
                    'last_page' => $bookings->lastPage(),
                    'per_page' => $bookings->perPage(),
                    'total' => $bookings->total(),
                    'from' => $bookings->firstItem(),
                    'to' => $bookings->lastItem(),
                ],
            ],
        ]);
    }

    public function show(Tenant $tenant, Booking $booking): Response
    {
        Gate::authorize('view', $booking);

        return Inertia::render('client-admin/bookings/show', [
            'tenant' => $this->tenantProp($tenant),
            'booking' => $this->bookingDetailProp($booking->loadMissing([
                'addons',
                'customer',
                'tariff:id,name,duration_hours,currency,price',
                'yacht:id,name,slug,capacity,marina',
            ])),
            'statuses' => $this->statuses(),
        ]);
    }

    public function approve(
        ApproveBookingRequest $request,
        Tenant $tenant,
        Booking $booking,
        BookingService $bookings,
    ): RedirectResponse {
        Gate::authorize('update', $booking);

        $bookings->approve(
            $booking,
            $request->validated('deposit_amount') !== null ? (float) $request->validated('deposit_amount') : null,
            $request->validated('admin_note'),
        );

        return redirect()
            ->route('client.bookings.show', [$tenant, $booking])
            ->with('success', 'Booking request approved.');
    }

    public function reject(
        RejectBookingRequest $request,
        Tenant $tenant,
        Booking $booking,
        BookingService $bookings,
    ): RedirectResponse {
        Gate::authorize('update', $booking);

        $bookings->reject($booking, $request->validated('admin_note'));

        return redirect()
            ->route('client.bookings.show', [$tenant, $booking])
            ->with('success', 'Booking request rejected.');
    }

    /**
     * @return array<int, string>
     */
    private function statuses(): array
    {
        return [
            Booking::STATUS_PENDING_REVIEW,
            Booking::STATUS_APPROVED_PENDING_DEPOSIT,
            Booking::STATUS_REJECTED,
            Booking::STATUS_DEPOSIT_PAID,
            Booking::STATUS_CONFIRMED,
            Booking::STATUS_CANCELLED,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function bookingListProp(Booking $booking): array
    {
        return [
            'id' => $booking->id,
            'reference' => $booking->reference,
            'status' => $booking->status,
            'customer_name' => $booking->customer_name,
            'customer_email' => $booking->customer_email,
            'booking_date' => $booking->booking_date?->toDateString(),
            'starts_at' => $booking->starts_at?->toISOString(),
            'ends_at' => $booking->ends_at?->toISOString(),
            'party_size' => $booking->party_size,
            'estimated_total' => $booking->estimated_total,
            'currency' => $booking->currency,
            'created_at' => $booking->created_at?->toISOString(),
            'yacht_name' => $booking->yacht?->name['en'] ?? null,
            'tariff_name' => $booking->tariff?->name['en'] ?? null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function bookingDetailProp(Booking $booking): array
    {
        return [
            ...$this->bookingListProp($booking),
            'customer_phone' => $booking->customer_phone,
            'customer_message' => $booking->customer_message,
            'admin_note' => $booking->admin_note,
            'deposit_amount' => $booking->deposit_amount,
            'approved_at' => $booking->approved_at?->toISOString(),
            'rejected_at' => $booking->rejected_at?->toISOString(),
            'status_changed_at' => $booking->status_changed_at?->toISOString(),
            'yacht' => [
                'name' => $booking->yacht?->name,
                'slug' => $booking->yacht?->slug,
                'capacity' => $booking->yacht?->capacity,
                'marina' => $booking->yacht?->marina,
            ],
            'tariff' => $booking->tariff ? [
                'name' => $booking->tariff->name,
                'duration_hours' => $booking->tariff->duration_hours,
                'price' => $booking->tariff->price,
                'currency' => $booking->tariff->currency,
            ] : null,
            'addons' => $booking->addons
                ->map(fn ($addon): array => [
                    'name' => $addon->name,
                    'unit_price' => $addon->unit_price,
                    'quantity' => $addon->quantity,
                    'total' => $addon->total,
                    'currency' => $addon->currency,
                ])
                ->all(),
        ];
    }

    /**
     * @return array<string, string>
     */
    private function tenantProp(Tenant $tenant): array
    {
        return [
            'name' => $tenant->name,
            'slug' => $tenant->slug,
        ];
    }
}
