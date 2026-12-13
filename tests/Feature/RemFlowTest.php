<?php

namespace Tests\Feature;

use App\Models\Investor;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use App\Mail\InviteMail;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/** REM Invest and REM Admin working together on one database. */
class RemFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DemoSeeder::class);
    }

    private function investor(string $code): Investor
    {
        return Investor::where('code', $code)->firstOrFail();
    }

    private function asInvestor(string $code): Investor
    {
        $inv = $this->investor($code);
        $this->actingAs($inv, 'investor');

        return $inv;
    }

    private function admin(): static
    {
        return $this->actingAs(User::factory()->create());
    }

    private function plan(array $pcts): array
    {
        $alloc = [];
        foreach (array_column(config('rem.categories'), 'id') as $cat) {
            $pct = $pcts[$cat][0] ?? 0;
            $alloc[$cat] = ['on' => $pct > 0, 'pct' => $pct, 'project' => $pcts[$cat][1] ?? null];
        }

        return $alloc;
    }

    public function test_portal_needs_a_sign_in(): void
    {
        $this->get('/invest')->assertRedirect('/invest/login');
        $this->getJson('/invest/api/me')->assertUnauthorized();
        $this->get('/invest/invite/not-a-real-token')->assertStatus(410);
        $this->get('/invest/login')->assertOk()->assertSee('REM Invest sign in');
    }

    public function test_admin_needs_a_login(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->getJson('/admin/api/state')->assertUnauthorized();

        $user = User::factory()->create(['password' => 'secret-pass']);
        $this->post('/admin/login', ['email' => $user->email, 'password' => 'wrong'])->assertSessionHasErrors('email');
        $this->post('/admin/login', ['email' => $user->email, 'password' => 'secret-pass'])->assertRedirect('/admin');
        $this->get('/admin')->assertOk()->assertSee('Confirmed investment plans');
        // an admin is not an investor
        $this->get('/invest')->assertRedirect('/invest/login');
    }

    public function test_invite_link_sets_a_password_once_then_email_login(): void
    {
        Mail::fake();
        $r = $this->admin()->postJson('/admin/api/investors', ['name' => 'Ivana  Kostova', 'email' => 'ivana@example.com', 'capital' => 75000, 'privacy' => 'visible'])
            ->assertOk()->assertJsonPath('created', 'INV-1043');
        $r->assertJsonPath('mailed', true);
        $link = parse_url($r->json('link'), PHP_URL_PATH);
        // the investor gets the link by email
        Mail::assertSent(InviteMail::class, fn (InviteMail $m) => $m->hasTo('ivana@example.com') && $m->link === $r->json('link') && ! $m->reset);
        $new = collect($r->json('investors'))->firstWhere('id', 'INV-1043');
        $this->assertSame('Ivana Kostova', $new['name']);
        $this->assertFalse($new['hasPassword']);
        $this->assertTrue($new['inviteOpen']);
        $this->assertArrayNotHasKey('link', $new);
        Auth::guard('web')->logout();

        // the link alone does not open the portal
        $this->get($link)->assertOk()->assertSee('Set a password');
        $this->get('/invest')->assertRedirect('/invest/login');

        $this->post($link, ['password' => 'longpass1', 'password_confirmation' => 'other'])->assertSessionHasErrors('password');
        $this->post($link, ['password' => 'short', 'password_confirmation' => 'short'])->assertSessionHasErrors('password');
        $this->post($link, ['password' => 'longpass1', 'password_confirmation' => 'longpass1'])->assertRedirect('/invest');
        $this->getJson('/invest/api/me')->assertOk()->assertJsonPath('state.capital', 75000);

        // used once: the link is dead
        $this->post('/invest/logout')->assertRedirect('/invest/login');
        $this->get($link)->assertStatus(410);
        $this->get('/invest')->assertRedirect('/invest/login');

        $this->post('/invest/login', ['email' => 'ivana@example.com', 'password' => 'wrong'])->assertSessionHasErrors('email');
        $this->post('/invest/login', ['email' => 'ivana@example.com', 'password' => 'longpass1'])->assertRedirect('/invest');
        $this->get('/invest')->assertOk()->assertSee('Ivana Kostova');

        // a second link for someone with a password is a "new password" email
        $this->admin()->postJson('/admin/api/investors/INV-1043/invite')->assertOk()->assertJsonPath('mailed', true);
        Mail::assertSent(InviteMail::class, fn (InviteMail $m) => $m->hasTo('ivana@example.com') && $m->reset);
        $html = (new InviteMail(Investor::where('code', 'INV-1043')->first(), 'http://x/invite/abc', true))->render();
        $this->assertStringContainsString('Set a new password', $html);
    }

    public function test_expired_or_replaced_invite_links_do_not_work(): void
    {
        $inv = $this->investor('INV-1042');
        $old = parse_url($inv->newInvite(), PHP_URL_PATH);
        $new = parse_url($inv->newInvite(), PHP_URL_PATH);
        $this->get($old)->assertStatus(410);
        $this->get($new)->assertOk();

        $this->travel(config('rem.invite_days') + 1)->days();
        $this->get($new)->assertStatus(410);
    }

    public function test_investor_cannot_change_capital(): void
    {
        $inv = $this->asInvestor('INV-1042');
        $this->patchJson('/invest/api/me', ['capital' => 999999, 'name' => 'Filip F.'])->assertOk();
        $this->assertSame(100000, $inv->fresh()->capital);
        $this->assertSame('Filip F.', $inv->fresh()->name);
    }

    public function test_confirm_approve_and_finish_with_payback(): void
    {
        $inv = $this->asInvestor('INV-1042');

        $this->patchJson('/invest/api/me', ['alloc' => $this->plan(['stocks' => [60, 'smart-index'], 'build' => [50, 'urban-living']])])->assertStatus(422);
        $this->postJson('/invest/api/me/confirm', ['alloc' => $this->plan(['stocks' => [100, 'urban-living']])])->assertStatus(422);
        $this->postJson('/invest/api/me/confirm', ['alloc' => $this->plan(['stocks' => [40, 'smart-index']])])->assertStatus(422);

        $this->postJson('/invest/api/me/confirm', ['alloc' => $this->plan([
            'stocks' => [33, 'smart-index'], 'build' => [33, 'urban-living'], 'renovate' => [34, 'old-town-ohrid'],
        ])])->assertOk()
            ->assertJsonPath('state.locked.stocks.status', 'pending')
            ->assertJsonPath('state.locked.stocks.amount', 33000)
            ->assertJsonPath('state.locked.renovate.amount', 34000);

        $this->admin()->postJson('/admin/api/investors/INV-1042/approve')->assertOk();
        $this->actingAs($inv->fresh(), 'investor')->getJson('/invest/api/me')->assertJsonPath('state.locked.stocks.status', 'locked');

        $this->admin()->postJson('/admin/api/projects/smart-index/finish')->assertOk()
            ->assertJsonPath('finished.paid', 33000 + (int) round(33000 * 0.108))
            ->assertJsonPath('finished.investors', 1);
        $inv->refresh();
        $this->assertSame(100000 + (int) round(33000 * 0.108), $inv->capital);
        $this->assertSame('realized', Project::find('smart-index')->status);

        // the paid-back money is free for a new plan
        $free = $inv->capital - $inv->committed();
        $this->actingAs($inv, 'investor')->postJson('/invest/api/me/confirm', ['alloc' => $this->plan(['stocks' => [100, 'smart-index']])])->assertStatus(422);
        $this->postJson('/invest/api/me/confirm', ['alloc' => $this->plan(['stocks' => [100, 'balkan-growth']])])->assertOk()
            ->assertJsonPath('state.locked.stocks.amount', $free);
    }

    public function test_admin_adds_funds_but_cannot_edit_a_confirmed_plan(): void
    {
        $this->admin();
        $this->patchJson('/admin/api/investors/INV-1017', ['capital' => 1, 'amounts' => ['build' => 1]])->assertStatus(405);
        $this->postJson('/admin/api/investors/INV-1017/funds', ['amount' => 0])->assertStatus(422);
        $this->postJson('/admin/api/investors/INV-1017/funds', ['amount' => 50000])->assertOk();

        $inv = $this->investor('INV-1017');
        $this->assertSame(300000, $inv->capital);
        $this->assertSame([100000, 150000], $inv->commitments()->orderBy('amount')->pluck('amount')->all());

        // the new money is free for the investor to plan
        $this->actingAs($inv, 'investor')->postJson('/invest/api/me/confirm', ['alloc' => $this->plan(['stocks' => [100, 'smart-index']])])
            ->assertOk()->assertJsonPath('state.locked.stocks.amount', 50000);
    }

    public function test_investor_requests_a_change_and_admin_releases_or_keeps(): void
    {
        $this->asInvestor('INV-1017');
        $this->postJson('/invest/api/me/change', ['note' => 'Move more into construction'])->assertOk()->assertJsonPath('state.changeRequest', true);
        $this->postJson('/invest/api/me/change')->assertStatus(422); // already asked
        // the investor can take it back, and ask again
        $this->deleteJson('/invest/api/me/change')->assertOk()->assertJsonPath('state.changeRequest', false);
        $this->deleteJson('/invest/api/me/change')->assertStatus(422);
        $this->postJson('/invest/api/me/change', ['note' => 'Move more into construction'])->assertOk()->assertJsonPath('state.changeNote', 'Move more into construction');

        $r = $this->admin()->getJson('/admin/api/state');
        $this->assertSame('Move more into construction', collect($r->json('investors'))->firstWhere('id', 'INV-1017')['changeNote']);
        $this->postJson('/admin/api/investors/INV-1017/keep')->assertOk();
        $this->assertFalse($this->investor('INV-1017')->change_request);
        $this->assertSame(2, $this->investor('INV-1017')->commitments()->count());

        $this->postJson('/admin/api/investors/INV-1038/release')->assertOk();
        $this->assertSame(0, $this->investor('INV-1038')->commitments()->count());

        // no plan, nothing to change
        $this->asInvestor('INV-1042');
        $this->postJson('/invest/api/me/change')->assertStatus(422);
    }

    public function test_removed_account_cannot_sign_in_but_plan_stays(): void
    {
        $inv = $this->investor('INV-1017');
        $inv->password = 'longpass1';
        $inv->save();

        $r = $this->admin()->deleteJson('/admin/api/investors/INV-1017')->assertOk();
        $this->assertTrue(collect($r->json('investors'))->firstWhere('id', 'INV-1017')['removed']);
        $this->postJson('/admin/api/investors/INV-1017/approve')->assertOk();
        Auth::guard('web')->logout();

        $this->post('/invest/login', ['email' => 'elena@example.com', 'password' => 'longpass1'])->assertSessionHasErrors('email');
    }

    public function test_each_investor_gets_their_own_results_and_activity(): void
    {
        // a new investor has nothing yet, apart from their account
        $this->asInvestor('INV-1042');
        $me = $this->getJson('/invest/api/me')->assertOk();
        $this->assertSame([], $me->json('state.payouts'));
        $this->assertSame((array) [], (array) $me->json('state.locked'));
        $this->assertSame(['opened'], array_column($me->json('state.activity'), 'type'));

        // another investor sees only their own money, payouts and history
        $this->asInvestor('INV-1017');
        $elena = $this->getJson('/invest/api/me')->assertOk();
        $this->assertSame(['build', 'rent-sell'], collect($elena->json('state.locked'))->keys()->sort()->values()->all());
        $this->assertSame([['project' => 'central-flip-01', 'amount' => 40000, 'gain' => 11760]], collect($elena->json('state.payouts'))->map(fn ($p) => \Illuminate\Support\Arr::only($p, ['project', 'amount', 'gain']))->all());
        $this->assertSame('approved', $elena->json('state.activity.0.type'));

        // REM finishes one of her projects: payout + activity, for her only
        $this->admin()->postJson('/admin/api/investors/INV-1017/funds', ['amount' => 1000])->assertOk();
        $this->postJson('/admin/api/projects/grand-river/finish')->assertOk();
        $r = $this->actingAs($this->investor('INV-1017'), 'investor')->getJson('/invest/api/me')->assertOk();
        $this->assertSame(['grand-river', 'central-flip-01'], array_column($r->json('state.payouts'), 'project'));
        $this->assertSame(19200, $r->json('state.payouts.0.gain')); // 100,000 at 19.2%
        $this->assertSame(['payout', 'funds'], array_slice(array_column($r->json('state.activity'), 'type'), 0, 2));
        $this->assertStringContainsString('€119,200 paid back', $r->json('state.activity.0.detail'));

        $this->assertSame(0, $this->investor('INV-1042')->payouts()->count());
        $this->assertSame(1, $this->investor('INV-1042')->events()->count());
    }

    public function test_reset_restores_sample_data(): void
    {
        $this->admin();
        $this->postJson('/admin/api/projects/grand-river/finish')->assertOk();
        $this->postJson('/admin/api/reset')->assertOk();
        $this->assertSame('active', Project::find('grand-river')->status);
        $this->assertSame(4, Investor::count());
    }
    public function test_investor_portal_in_macedonian(): void
    {
        // sign-in page: switch to MK, remembered for the portal
        $this->get('/invest/login')->assertSee('REM Invest sign in.');
        $this->from('/invest/login')->get('/invest/language/mk')->assertRedirect('/invest/login')->assertCookie('rem_invest_locale', 'mk');
        $this->get('/invest/login')->assertSee('<html lang="mk">', false)->assertSee('Најава во REM Invest.');
        $this->post('/invest/login', ['email' => 'elena@example.com', 'password' => 'wrong-pass'])->assertSessionHasErrors(['email' => 'Е-поштата или лозинката не се точни.']);

        // the portal, its script texts, the activity log and the plan messages
        $this->asInvestor('INV-1017');
        $this->get('/invest')->assertOk()->assertSee('Мој инвестициски план')->assertSee('Удел')->assertSee('window.REM_I18N', false);
        $act = collect($this->getJson('/invest/api/me')->json('state.activity'));
        $this->assertSame('REM го одобри планот', $act->firstWhere('type', 'approved')['title']);
        $this->assertSame('250.000 € сега се заклучени на вашите проекти додека не завршат.', $act->firstWhere('type', 'approved')['detail']);
        $this->assertSame('Central Flip 01 е завршен', $act->firstWhere('type', 'payout')['title']);
        $this->postJson('/invest/api/me/change')->assertOk();
        $this->postJson('/invest/api/me/change')->assertStatus(422)->assertJsonPath('errors.plan.0', 'Веќе побаравте од REM да го промени вашиот план.');

        // back to English
        $this->from('/invest')->get('/invest/language/en')->assertRedirect('/invest');
        $this->get('/invest')->assertSee('My investment plan')->assertDontSee('window.REM_I18N', false);
        $this->assertSame('Plan approved by REM', collect($this->getJson('/invest/api/me')->json('state.activity'))->firstWhere('type', 'approved')['title']);
    }

}
