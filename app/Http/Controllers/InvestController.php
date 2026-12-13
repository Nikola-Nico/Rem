<?php

namespace App\Http\Controllers;

use App\Models\Investor;
use App\Models\Project;
use App\Services\Plans;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

/** REM Invest: the private investor portal (signed-in investors only). */
class InvestController extends Controller
{
    public function show(): View
    {
        return view('invest.portal', ['boot' => $this->payload($this->investor())]);
    }

    public function state(): JsonResponse
    {
        return response()->json($this->payload($this->investor()));
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:60'],
            'privacy' => ['sometimes', Rule::in(['anon', 'visible'])],
            'alloc' => ['sometimes', 'array'],
        ]);

        return response()->json($this->payload(Plans::saveDraft($this->investor(), $data)));
    }

    public function confirm(Request $request): JsonResponse
    {
        $data = $request->validate(['alloc' => ['required', 'array']]);

        return response()->json($this->payload(Plans::confirm($this->investor(), $data['alloc'])));
    }

    public function requestChange(Request $request): JsonResponse
    {
        $data = $request->validate(['note' => ['nullable', 'string', 'max:500']]);

        return response()->json($this->payload(Plans::requestChange($this->investor(), $data['note'] ?? null)));
    }

    public function withdrawChange(): JsonResponse
    {
        return response()->json($this->payload(Plans::withdrawChange($this->investor())));
    }

    private function investor(): Investor
    {
        return Auth::guard('investor')->user();
    }

    private function payload(Investor $investor): array
    {
        return ['state' => $investor->toPortal(), 'projects' => Project::forClient()];
    }
}
