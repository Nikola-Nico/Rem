<?php

namespace Tests\Feature;

use App\Mail\InquiryReceived;
use App\Models\Inquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/** The public REM website, served by the same app as REM Invest and REM Admin. */
class WebsiteTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_public_page_loads(): void
    {
        $pages = ['/', '/for-owners', '/find-a-property', '/services', '/investors', '/about', '/book-a-call', '/thank-you', '/apartments/a-7b'];
        foreach (['3d-rendering', 'furnishing-renovation', 'short-term-rental', 'long-term-management', 'empty-property-care', 'cleaning', 'buying-selling'] as $slug) {
            $pages[] = "/services/$slug";
        }
        foreach ($pages as $url) {
            $this->get($url)->assertOk();
        }
        $this->get('/services/not-a-service')->assertNotFound();
    }

    public function test_macedonian_website(): void
    {
        $pages = ['/', '/for-owners', '/find-a-property', '/services', '/investors', '/about', '/book-a-call', '/thank-you', '/apartments/a-7b', '/services/cleaning'];
        foreach ($pages as $url) {
            $html = $this->get('/mk'.rtrim($url, '/'))->assertOk()->assertSee('<html lang="mk">', false)->getContent();
            // links stay in Macedonian, and the page offers its English version
            $this->assertStringNotContainsString('href="/services"', $html, $url);
            $this->assertStringContainsString('hreflang="en" href="'.url($url === '/' ? '/' : $url).'"', $html, $url);
            $this->assertStringContainsString('window.REM_I18N', $html, $url);
        }
        $this->get('/mk')->assertSee('Вие го поседувате.')->assertSee('href="/mk/services"', false)->assertDontSee('You own it. We make it earn.');
        $this->get('/mk/services/cleaning')->assertSee('Чистење');
        $this->get('/')->assertSee('<html lang="en">', false)->assertSee('You own it.')->assertDontSee('window.REM_I18N', false);

        // the form keeps its language after sending
        Mail::fake();
        $this->post('/mk/book-a-call', ['role' => 'owner', 'name' => 'Тест', 'email' => 'test@example.com', 'consent' => '1'])
            ->assertRedirect('/mk/thank-you');
    }

    public function test_every_macedonian_text_is_translated(): void
    {
        $mk = json_decode(file_get_contents(lang_path('mk.json')), true);
        foreach (glob(resource_path('views/{*,services/*,partials/*}.blade.php'), GLOB_BRACE) as $view) {
            preg_match_all("/__\\('((?:[^'\\\\]|\\\\.)*)'\\)/", file_get_contents($view), $m);
            foreach ($m[1] as $key) {
                $key = stripslashes($key);
                $this->assertArrayHasKey($key, $mk, basename($view).': '.$key);
            }
        }
    }

    public function test_admin_in_macedonian(): void
    {
        // sign-in page: English by default, Macedonian after the switch (remembered in a cookie)
        $this->get('/admin/login')->assertSee('REM Admin sign in.')->assertSee('href="'.route('admin.language', 'mk').'"', false);
        $this->from('/admin/login')->get('/admin/language/mk')->assertRedirect('/admin/login')->assertCookie('rem_admin_locale', 'mk');
        $this->get('/admin/login')->assertSee('<html lang="mk">', false)->assertSee('Најава во REM Admin.');
        $this->post('/admin/login', ['email' => 'nobody@example.com', 'password' => 'wrong-pass'])->assertSessionHasErrors(['email' => 'Е-поштата или лозинката не се точни.']);

        // the panel, its script texts and the server messages
        $this->actingAs(User::factory()->create());
        $this->get('/admin')->assertOk()->assertSee('Потврдени инвестициски планови')->assertSee('window.REM_I18N', false);
        Inquiry::create(['role' => 'investor', 'name' => 'Ana', 'email' => 'ana@example.com', 'details' => ['language' => 'Macedonian', 'owns' => 'yes'], 'status' => 'new']);
        $this->getJson('/admin/api/state')->assertJsonPath('inquiries.0.roleLabel', 'Инвеститор')
            ->assertJsonPath('inquiries.0.details.0', ['Поседува стан во Северна Македонија', 'Да']);
        $this->postJson('/admin/api/investors', ['name' => 'X', 'email' => 'not-an-email', 'capital' => 1000, 'privacy' => 'anon'])
            ->assertStatus(422)->assertJsonPath('errors.email.0', 'Внесете валидна е-пошта.');

        // back to English; unknown languages and other sites are refused
        $this->from('/admin')->get('/admin/language/en')->assertRedirect('/admin');
        $this->get('/admin')->assertSee('Confirmed investment plans')->assertDontSee('window.REM_I18N', false);
        $this->get('/admin/language/tr')->assertNotFound();
        $this->from('https://evil.example/admin')->get('/admin/language/mk')->assertRedirect(route('admin'));
    }

    public function test_book_a_call_offers_english_and_macedonian_only(): void
    {
        foreach (['/book-a-call', '/mk/book-a-call'] as $url) {
            $html = $this->get($url)->getContent();
            preg_match('#<select name="language">(.*?)</select>#s', $html, $m);
            $this->assertSame(['', 'English', 'Macedonian'], array_map(fn ($o) => $o, preg_match_all('#value="([^"]*)"#', $m[1], $v) ? $v[1] : []), $url);
        }
        $this->get('/mk/book-a-call')->assertSee('<option value="Macedonian" selected', false);
    }

    public function test_home_hero_buttons(): void
    {
        $this->get('/')->assertSeeInOrder(['hero__cta', 'class="btn btn--gold" href="/for-owners"', 'For owners', 'class="btn btn--ghost-gold" href="/find-a-property"', 'Find a property'], false);
        $this->get('/mk')->assertSeeInOrder(['hero__cta', 'href="/mk/for-owners"', 'За сопственици', 'href="/mk/find-a-property"', 'Најди имот'], false);
        $this->get('/mk/investors')->assertSee('href="'.route('invest.language', 'mk').'"', false);
    }

    public function test_property_data_api(): void
    {
        $this->getJson('/api/listings')->assertOk()->assertJsonStructure(['listings' => [['id', 'mode', 'price']]]);
        $this->getJson('/api/units?building=A')->assertOk()->assertJsonStructure(['units']);
        $this->getJson('/api/buildings')->assertOk()->assertJsonStructure(['buildings']);
        $this->get('/find-a-property')->assertSee('/api/listings', false);
    }

    public function test_book_a_call_form(): void
    {
        Mail::fake();
        $this->post('/book-a-call', ['role' => 'owner', 'name' => 'Test', 'email' => 'bad'])->assertSessionHasErrors(['email', 'consent']);
        $this->assertSame(0, Inquiry::count());

        $this->post('/book-a-call', [
            'role' => 'investor', 'name' => 'Petar Nikolov', 'email' => 'petar@example.com', 'phone' => '+389 70 111 222',
            'capital' => '€50,000 – €150,000', 'timeline' => 'Now', 'interests' => ['renovate', 'build'], 'owns' => 'no',
            'message' => 'Interested in renovation projects.', 'consent' => '1',
        ])->assertRedirect('/thank-you');

        $q = Inquiry::sole();
        $this->assertSame('new', $q->status);
        $this->assertContains(['Interested in', 'Buying to renovate, Construction'], $q->readable());
        $this->assertContains(['Owns a unit in North Macedonia', 'Not yet'], $q->readable());
        Mail::assertSent(InquiryReceived::class, fn ($m) => $m->hasTo('info@rem.mk') && $m->hasReplyTo('petar@example.com'));
        $this->assertStringContainsString('Petar Nikolov', (new InquiryReceived($q))->render());
    }

    public function test_enquiries_show_in_admin_and_change_status(): void
    {
        $q = Inquiry::create(['role' => 'owner', 'name' => 'Ana Owner', 'email' => 'ana.owner@example.com', 'details' => ['status' => 'empty', 'services' => ['cleaning']]]);

        $this->getJson('/admin/api/state')->assertUnauthorized();
        $this->patchJson("/admin/api/inquiries/{$q->id}", ['status' => 'closed'])->assertUnauthorized();

        $this->actingAs(User::factory()->create());
        $r = $this->getJson('/admin/api/state')->assertOk();
        $this->assertSame([['The property is now', 'Empty'], ['Services', 'Cleaning']], $r->json('inquiries.0.details'));
        $this->get('/admin')->assertOk()->assertSee('Website enquiries');

        $this->patchJson("/admin/api/inquiries/{$q->id}", ['status' => 'nonsense'])->assertStatus(422);
        $this->patchJson("/admin/api/inquiries/{$q->id}", ['status' => 'contacted'])->assertOk()->assertJsonPath('inquiries.0.status', 'contacted');
        $this->assertSame('contacted', $q->fresh()->status);

        // the sample-data reset keeps real enquiries
        $this->postJson('/admin/api/reset')->assertOk();
        $this->assertSame(1, Inquiry::count());
    }

    public function test_website_links_to_investor_login(): void
    {
        $this->get('/')->assertSee('Investor login')->assertSee(route('login'), false);
        $this->get('/investors')->assertSee('Sign in to REM Invest');
        $this->get(route('login'))->assertOk();
    }
}
