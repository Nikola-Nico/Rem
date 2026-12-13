<footer class="footer">
  <div class="wrap">
    <div class="footer__top">
      <div>
        <img class="logo logo--foot" src="/assets/images/brand/rem-logo-white.png" alt="{{ __('REM') }}" width="943" height="366">
        <p>{!! __('One team for your property\'s whole life.<br>One contact. Published prices.') !!}</p>
        <span class="eyebrow">{!! __('Follow') !!}</span>
        <div class="social">
          <a href="https://www.instagram.com/remrealestate.mk" aria-label="{{ __('Instagram') }}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/></svg></a>
          <a href="#" aria-label="{{ __('Facebook [MISSING: link]') }}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg></a>
          <a href="#" aria-label="{{ __('LinkedIn [MISSING: link]') }}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9v10M5 5v.5M10 19v-6a3 3 0 0 1 6 0v6M10 9v10"/></svg></a>
        </div>
      </div>
      <nav aria-label="{{ __('Explore') }}">
        <span class="eyebrow">{!! __('Explore') !!}</span>
        <a href="{{ lurl('/') }}">{!! __('Home') !!}</a><a href="{{ lurl('/for-owners') }}">{!! __('For owners') !!}</a><a href="{{ lurl('/find-a-property') }}">{!! __('Find a property') !!}</a><a href="{{ lurl('/services') }}">{!! __('Services') !!}</a><a href="{{ lurl('/investors') }}">{!! __('Investors') !!}</a><a href="{{ lurl('/about') }}">{!! __('About') !!}</a>
      </nav>
      <div>
        <span class="eyebrow">{!! __('Contact') !!}</span>
        <span>{!! __('Sv. Kiril i Metodij 3, Skopje') !!}</span>
        <a href="mailto:info@rem.mk">info@rem.mk</a>
        <a href="tel:+38970886624">+389 70 886 624</a>
        <a href="https://www.instagram.com/remrealestate.mk">Instagram @remrealestate.mk</a>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© {{ date('Y') }} REM Real Estate</span>
      <a class="footer__credit" href="https://next.edu.mk" target="_blank" rel="noopener">{!! __('Project made at') !!} <img src="/brand/brainster-next-logo-white.svg" alt="Brainster Next College" width="178" height="38" loading="lazy"></a>
      <span><a href="{{ (app()->getLocale() === 'mk' ? route('invest.language', 'mk') : route('login')) }}" class="footer__invest">{!! __('Investor login') !!}</a> · <a href="{{ lurl('/privacy') }}">{!! __('Privacy') !!}</a> · <a href="{{ lurl('/terms') }}">{!! __('Terms') !!}</a> · <a href="{{ lurl('/cookies') }}">{!! __('Cookies') !!}</a></span>
    </div>
  </div>
</footer>
