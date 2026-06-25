<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMarketingLeadRequest;
use App\Models\MarketingLead;
use Illuminate\Http\RedirectResponse;

class MarketingLeadController extends Controller
{
    public function store(StoreMarketingLeadRequest $request): RedirectResponse
    {
        MarketingLead::query()->create($request->validated());

        return back()->with('success', true);
    }
}
