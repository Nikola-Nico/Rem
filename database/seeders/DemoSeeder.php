<?php

namespace Database\Seeders;

use App\Models\Commitment;
use App\Models\Investor;
use App\Models\Payout;
use App\Models\Project;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Demo projects and investors from the REM Invest video. Every name and figure
 * is invented. [VERIFY: real project list and returns]
 * Running it again (admin "Reset sample data") puts everything back to the start.
 */
class DemoSeeder extends Seeder
{
    public const ACTIVE = [
        ['diamond-residence-18', 'Diamond Residence 18', 'renovate', 'Renovation', 'Centar, Skopje', 185000, 245000, 72, 32.4, 'living-wide'],
        ['grand-river', 'Grand River Apartments', 'rent-sell', 'Rental', 'Karpoš, Skopje', 240000, 286000, 85, 19.2, 'facade-balconies'],
        ['sky-city-suites', 'Sky City Suites', 'furnish', 'Furnishing', 'Aerodrom, Skopje', 75000, 94000, 58, 25.3, 'svc-furnishing'],
        ['urban-living', 'Urban Living Development', 'build', 'Construction', 'Kisela Voda, Skopje', 420000, 570000, 36, 35.7, 'apartment-block'],
        ['balkan-growth', 'Balkan Growth Portfolio', 'stocks', 'Stocks', 'Regional market', 120000, 135000, 64, 12.5, 'analytics'],
        ['hospitality-growth', 'Hospitality Growth', 'business', 'Business', 'Skopje', 160000, 206000, 45, 28.1, 'hotel-bed'],
        ['vardar-view-flats', 'Vardar View Flats', 'rent-sell', 'Rental', 'Centar, Skopje', 210000, 248000, 40, 17.6, 'svc-long-term'],
        ['old-town-ohrid', 'Old Town Ohrid House', 'renovate', 'Renovation', 'Ohrid', 130000, 168000, 25, 29.2, 'cozy-room'],
        ['smart-index', 'Smart Index Basket', 'stocks', 'Stocks', 'Regional market', 80000, 88000, 50, 10.8, 'paperwork'],
        ['bitola-cafe', 'Širok Sokak Café', 'business', 'Business', 'Bitola', 70000, 86000, 30, 21.4, 'dining'],
        ['taftalidze-homes', 'Taftalidže Homes', 'build', 'Construction', 'Karpoš, Skopje', 520000, 690000, 12, 30.9, 'modern-exterior'],
        ['lake-studios', 'Lake Studios Ohrid', 'furnish', 'Furnishing', 'Ohrid', 60000, 75000, 70, 24.1, 'bedroom-calm'],
    ];

    // Only "Central Flip 01" appears in the video; the other six are demo fillers
    // so the Realized count (7) and the demo profit (€276,400) add up.
    public const REALIZED = [
        ['central-flip-01', 'Central Flip 01', 'renovate', 'Renovation', 'Centar, Skopje', 140000, 181200, 11, 'svc-long-term'],
        ['debar-maalo-loft', 'Debar Maalo Loft', 'renovate', 'Renovation', 'Debar Maalo, Skopje', 98000, 134000, 9, 'cozy-room'],
        ['lakeview-ohrid', 'Lakeview Ohrid Studios', 'furnish', 'Furnishing', 'Ohrid', 86000, 119500, 14, 'bedroom-calm'],
        ['aerodrom-block-b', 'Aerodrom Block B', 'build', 'Construction', 'Aerodrom, Skopje', 310000, 402000, 22, 'modern-exterior'],
        ['karpos-rentals', 'Karpoš Rental Pair', 'rent-sell', 'Rental', 'Karpoš, Skopje', 150000, 190000, 18, 'svc-short-term'],
        ['cafe-chain', 'Old Bazaar Café', 'business', 'Business', 'Čaršija, Skopje', 60000, 73700, 12, 'dining'],
        ['bitola-index', 'Regional Index Basket', 'stocks', 'Stocks', 'Regional market', 90000, 110000, 10, 'paperwork'],
    ];

    public const INVESTORS = [
        ['INV-1042', 'Filip Filipovski', 'filip@example.com', 100000, null, false, []],
        ['INV-1017', 'Elena Stojanova', 'elena@example.com', 250000, '2026-11-28', false, [
            'rent-sell' => [100000, 'grand-river', 'locked'],
            'build' => [150000, 'urban-living', 'locked'],
        ]],
        ['INV-1031', 'Marko Petrov', 'marko@example.com', 80000, '2026-12-09', false, [
            'renovate' => [40000, 'diamond-residence-18', 'pending'],
            'furnish' => [40000, 'sky-city-suites', 'pending'],
        ]],
        ['INV-1038', 'Ana Ristovska', 'ana@example.com', 120000, '2026-12-01', true, [
            'stocks' => [30000, 'balkan-growth', 'locked'],
            'business' => [90000, 'hospitality-growth', 'locked'],
        ]],
    ];

    // Each sample investor's past: [date, type, title, detail] and earlier
    // payouts [project, category, amount, gain, date]. Invented demo data.
    public const HISTORY = [
        'INV-1042' => [
            'events' => [['2026-12-10', 'opened', 'Account opened', 'REM opened your REM Invest account with a capital of €100,000.']],
            'payouts' => [],
        ],
        'INV-1017' => [
            'events' => [
                ['2026-06-02', 'opened', 'Account opened', 'REM opened your REM Invest account with a capital of €200,000.'],
                ['2026-10-15', 'payout', 'Central Flip 01 finished', '€51,760 paid back: your €40,000 plus €11,760 return (+29.4%).'],
                ['2026-11-27', 'funds', 'Funds added', '+€38,240 added to your capital by REM. It is free for your plan.'],
                ['2026-11-28', 'confirmed', 'Plan confirmed', '€250,000 reserved on Grand River Apartments and Urban Living Development. Waiting for REM to approve.'],
                ['2026-11-29', 'approved', 'Plan approved by REM', '€250,000 is now locked on your projects until they finish.'],
            ],
            'payouts' => [['central-flip-01', 'renovate', 40000, 11760, '2026-10-15']],
        ],
        'INV-1031' => [
            'events' => [
                ['2026-12-05', 'opened', 'Account opened', 'REM opened your REM Invest account with a capital of €80,000.'],
                ['2026-12-09', 'confirmed', 'Plan confirmed', '€80,000 reserved on Diamond Residence 18 and Sky City Suites. Waiting for REM to approve.'],
            ],
            'payouts' => [],
        ],
        'INV-1038' => [
            'events' => [
                ['2026-09-10', 'opened', 'Account opened', 'REM opened your REM Invest account with a capital of €115,440.'],
                ['2026-11-20', 'payout', 'Old Bazaar Café finished', '€24,560 paid back: your €20,000 plus €4,560 return (+22.8%).'],
                ['2026-12-01', 'confirmed', 'Plan confirmed', '€120,000 reserved on Balkan Growth Portfolio and Hospitality Growth. Waiting for REM to approve.'],
                ['2026-12-02', 'approved', 'Plan approved by REM', '€120,000 is now locked on your projects until they finish.'],
                ['2026-12-11', 'change', 'You asked to change your plan', 'I would like to move part of my money into construction.'],
            ],
            'payouts' => [['cafe-chain', 'business', 20000, 4560, '2026-11-20']],
        ],
    ];

    public function run(): void
    {
        DB::transaction(function () {
            Commitment::query()->delete();
            Investor::withTrashed()->forceDelete();
            Project::query()->delete();

            foreach (self::ACTIVE as $i => [$id, $name, $cat, $tag, $place, $invest, $value, $progress, $target, $img]) {
                Project::create(compact('id', 'name', 'cat', 'tag', 'place', 'invest', 'value', 'progress', 'target', 'img') + ['status' => 'active', 'sort' => $i]);
            }
            foreach (self::REALIZED as $i => [$id, $name, $cat, $tag, $place, $invest, $value, $months, $img]) {
                Project::create(compact('id', 'name', 'cat', 'tag', 'place', 'invest', 'value', 'months', 'img') + ['status' => 'realized', 'progress' => 100, 'sort' => 100 + $i]);
            }

            foreach (self::INVESTORS as [$code, $name, $email, $capital, $confirmed, $request, $plan]) {
                $inv = Investor::create([
                    'code' => $code, 'name' => $name, 'email' => $email, 'capital' => $capital,
                    'confirmed_at' => $confirmed, 'change_request' => $request,
                    'change_note' => $request ? 'I would like to move part of my money into construction.' : null,
                    // a fresh investor starts with 10% in each category, as in the video
                    'draft' => $plan ? null : array_fill_keys(array_column(config('rem.categories'), 'id'), ['on' => true, 'pct' => 10, 'project' => null]),
                ]);
                foreach ($plan as $cat => [$amount, $project, $status]) {
                    $inv->commitments()->create(['category' => $cat, 'project_id' => $project, 'amount' => $amount, 'status' => $status]);
                }
                foreach (self::HISTORY[$code]['events'] as [$at, $type, $title, $detail]) {
                    $inv->events()->create(['type' => $type, 'title' => $title, 'detail' => $detail, 'created_at' => $at.' 10:00:00']);
                }
                foreach (self::HISTORY[$code]['payouts'] as [$project, $cat, $amount, $gain, $at]) {
                    Payout::create(['investor_id' => $inv->id, 'project_id' => $project, 'category' => $cat, 'amount' => $amount, 'gain' => $gain, 'approved' => true, 'paid_at' => $at.' 10:00:00']);
                }
            }
        });
    }
}
