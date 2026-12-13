<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** A "Book a call" request from the website. */
class Inquiry extends Model
{
    public const ROLES = ['owner' => 'Property owner', 'seeker' => 'Looking for a property', 'investor' => 'Investor'];

    public const STATUSES = ['new', 'contacted', 'closed'];

    // form field => label, in the order REM reads them
    private const LABELS = [
        'country' => 'Lives in', 'location' => 'Property location', 'property' => 'Property type & size',
        'status' => 'The property is now', 'services' => 'Services', 'looking' => 'Wants to',
        'city' => 'City', 'bedrooms' => 'Bedrooms', 'budget' => 'Budget (€ per month)', 'date' => 'Move-in date',
        'needs' => 'Must-haves', 'capital' => 'Capital to invest', 'timeline' => 'Wants to start',
        'interests' => 'Interested in', 'owns' => 'Owns a unit in North Macedonia', 'call_time' => 'Preferred call time',
        'language' => 'Language', 'about' => 'Came from',
    ];

    private const VALUES = [
        'status' => ['empty' => 'Empty', 'rented' => 'Rented out', 'new' => 'New build / bare walls', 'own-use' => 'Used by the owner'],
        'looking' => ['short' => 'Book a short stay', 'long' => 'Rent long-term', 'buy' => 'Buy'],
        'owns' => ['yes' => 'Yes', 'no' => 'Not yet'],
        'language' => ['English' => 'English', 'Macedonian' => 'Macedonian', 'Turkish' => 'Turkish'],
        'services' => ['3d-rendering' => '3D rendering', 'furnishing-renovation' => 'Furnishing', 'short-term-rental' => 'Short-term rental', 'long-term-management' => 'Long-term management', 'empty-property-care' => 'Empty property care', 'cleaning' => 'Cleaning', 'buying-selling' => 'Selling it', 'not-sure' => 'Not sure yet'],
        'needs' => ['furnished' => 'Furnished', 'parking' => 'Parking', 'balcony' => 'Balcony', 'pets' => 'Pet friendly', 'self-checkin' => 'Self check-in'],
        'interests' => ['rent-sell' => 'Buying to rent and sell', 'renovate' => 'Buying to renovate', 'new-build' => 'Furnishing a new-build unit', 'furnish' => 'Furnished flats to rent out', 'build' => 'Construction', 'not-sure' => 'Not sure yet'],
    ];

    protected $fillable = ['role', 'name', 'email', 'phone', 'message', 'details', 'status', 'status_at'];

    protected function casts(): array
    {
        return ['details' => 'array', 'status_at' => 'datetime'];
    }

    public function roleLabel(): string
    {
        return self::ROLES[$this->role] ?? $this->role;
    }

    /** The answers as readable [label, value] pairs, empty ones left out. */
    public function readable(bool $translate = false): array
    {
        $tr = fn ($s) => $translate ? __($s) : $s;
        $out = [];
        foreach (self::LABELS as $key => $label) {
            $label = $tr($label);
            $v = $this->details[$key] ?? null;
            $map = self::VALUES[$key] ?? [];
            $v = is_array($v) ? implode(', ', array_map(fn ($x) => isset($map[$x]) ? $tr($map[$x]) : $x, $v)) : (isset($map[$v]) ? $tr($map[$v]) : $v);
            if ($v !== null && $v !== '') {
                $out[] = [$label, (string) $v];
            }
        }

        return $out;
    }

    public function toAdmin(): array
    {
        return [
            'id' => $this->id,
            'role' => $this->role,
            'roleLabel' => __($this->roleLabel()),
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'message' => $this->message,
            'details' => $this->readable(translate: true),
            'status' => $this->status,
            'at' => $this->created_at->format('Y-m-d H:i'),
        ];
    }
}
