<?php

namespace App\Http\Controllers;

use App\Mail\InquiryReceived;
use App\Models\Inquiry;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Mail;

class InquiryController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'role' => 'required|in:owner,seeker,investor',
            'name' => 'required|string|max:120',
            'email' => 'required|email',
            'phone' => 'nullable|string|max:40',
            'country' => 'nullable|string|max:80',
            'location' => 'nullable|string|max:80',
            'property' => 'nullable|string|max:80',
            'status' => 'nullable|in:empty,rented,new,own-use',
            'looking' => 'nullable|in:short,long,buy',
            'city' => 'nullable|string|max:40',
            'bedrooms' => 'nullable|string|max:10',
            'budget' => 'nullable|numeric|min:0',
            'date' => 'nullable|date',
            'needs' => 'array',
            'needs.*' => 'string|max:30',
            'capital' => 'nullable|string|max:40',
            'timeline' => 'nullable|string|max:40',
            'interests' => 'array',
            'interests.*' => 'string|max:30',
            'owns' => 'nullable|in:yes,no',
            'services' => 'array',
            'services.*' => 'string|max:60',
            'call_time' => 'nullable|string|max:60',
            'language' => 'nullable|string|max:30',
            'message' => 'nullable|string|max:3000',
            'about' => 'nullable|string|max:200',
            'consent' => 'accepted',
        ]);

        // Saved for REM Admin ("Website enquiries"), then the REM team is told by email.
        // If the email fails the request is still saved, and the visitor still gets Thank you.
        $inquiry = Inquiry::create([
            'role' => $data['role'],
            'name' => trim($data['name']),
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'message' => $data['message'] ?? null,
            'details' => Arr::except($data, ['role', 'name', 'email', 'phone', 'message', 'consent']),
        ]);
        try {
            Mail::to(config('rem.inquiries_to'))->send(new InquiryReceived($inquiry));
        } catch (\Throwable $e) {
            report($e);
        }

        return redirect(lroute('thank-you'));
    }
}
