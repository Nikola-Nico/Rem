<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('Book a call · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('Tell us about your property or what you’re looking for. We reply with next steps and a quote up front.') }}">
  <meta name="theme-color" content="#0E1A2B">
  <link rel="icon" type="image/png" href="/assets/images/brand/favicon.png">
  @vite(['resources/css/app.css', 'resources/css/pages.css', 'resources/js/site.js'])
  @include('partials.i18n')
</head>
<body data-page="book">
  <a class="skip-link" href="#main">{!! __('Skip to content') !!}</a>
  @include('partials.header')
  <main id="main">

    <section class="sec sec--first">
      <div class="wrap book">
        <div class="book__intro">
          <p class="eyebrow">{!! __('Book a call') !!}</p>
          <h1 class="h1 h1--m">{!! __('Tell us about your property or what you’re looking for') !!}</h1>
          <p class="muted">{!! __('We reply within [VERIFY: response time] with next steps and a quote up front.') !!}</p>
          <div class="book__next">
            <h2 class="h3">{!! __('What happens next') !!}</h2>
            <ol><li>{!! __('We read your request') !!}</li><li>{!! __('A short call at a time that suits you') !!}</li><li>{!! __('You get a clear quote') !!}</li><li>{!! __('We take it from there') !!}</li></ol>
          </div>
          <h2 class="h3">{!! __('Prefer to talk now?') !!}</h2>
          <p class="muted"><a href="tel:+38970886624">+389 70 886 624</a> · <a href="mailto:info@rem.mk">info@rem.mk</a></p>
          <a class="btn btn--ghost-gold" href="https://wa.me/38970886624">{!! __('Message us on WhatsApp') !!}</a>
        </div>
        <form class="form" id="inquiry" method="POST" action="{{ lroute('inquiry.store') }}" novalidate>
          @csrf
          <fieldset class="form__full"><legend>{!! __('I am…') !!}</legend><div class="picks"><label class="pick"><input type="radio" name="role" value="owner" checked><span>{!! __('A property owner') !!}</span></label><label class="pick"><input type="radio" name="role" value="seeker"><span>{!! __('Looking for a property') !!}</span></label><label class="pick"><input type="radio" name="role" value="investor"><span>{!! __('An investor') !!}</span></label></div></fieldset>
          <label class="field"><span>{!! __('Full name') !!}</span><input name="name" autocomplete="name" placeholder="{{ __('Your name') }}" required></label>
          <label class="field"><span>{!! __('Email') !!}</span><input name="email" type="email" autocomplete="email" placeholder="name@email.com" required></label>
          <label class="field"><span>{!! __('Phone / WhatsApp') !!}</span><input name="phone" type="tel" autocomplete="tel" placeholder="{{ __('+389 or +49 …') }}"></label>
          <label class="field"><span>{!! __('Country you live in') !!}</span><input name="country" autocomplete="country-name" placeholder="{{ __('e.g. Germany') }}"></label>
          <div class="form__role form__full" data-for="owner">
            <p class="form__sec">{!! __('About your property') !!}</p>
            <label class="field"><span>{!! __('Property location') !!}</span><select name="location"><option value="">{!! __('Choose a city') !!}</option><option value="Skopje">{!! __('Skopje') !!}</option><option value="Ohrid">{!! __('Ohrid') !!}</option><option value="Bitola">{!! __('Bitola') !!}</option><option value="Other">{!! __('Other') !!}</option></select></label>
            <label class="field"><span>{!! __('Property type &amp; size') !!}</span><input name="property" placeholder="{{ __('e.g. 2-bed flat, 68 m²') }}"></label>
            <fieldset class="form__full"><legend>{!! __('The property is now') !!}</legend><div class="picks"><label class="pick"><input type="radio" name="status" value="empty"><span>{!! __('Empty') !!}</span></label><label class="pick"><input type="radio" name="status" value="rented"><span>{!! __('Rented out') !!}</span></label><label class="pick"><input type="radio" name="status" value="new"><span>{!! __('New build / bare walls') !!}</span></label><label class="pick"><input type="radio" name="status" value="own-use"><span>{!! __('I use it myself') !!}</span></label></div></fieldset>
            <fieldset class="form__full"><legend>{!! __('Services you’re interested in') !!}</legend><div class="picks"><label class="pick"><input type="checkbox" name="services[]" value="3d-rendering"><span>{!! __('3D rendering') !!}</span></label><label class="pick"><input type="checkbox" name="services[]" value="furnishing-renovation"><span>{!! __('Furnishing') !!}</span></label><label class="pick"><input type="checkbox" name="services[]" value="short-term-rental"><span>{!! __('Short-term rental') !!}</span></label><label class="pick"><input type="checkbox" name="services[]" value="long-term-management"><span>{!! __('Long-term management') !!}</span></label><label class="pick"><input type="checkbox" name="services[]" value="empty-property-care"><span>{!! __('Empty property care') !!}</span></label><label class="pick"><input type="checkbox" name="services[]" value="cleaning"><span>{!! __('Cleaning') !!}</span></label><label class="pick"><input type="checkbox" name="services[]" value="buying-selling"><span>{!! __('Selling it') !!}</span></label><label class="pick"><input type="checkbox" name="services[]" value="not-sure"><span>{!! __('Not sure yet') !!}</span></label></div></fieldset>
          </div>
          <div class="form__role form__full" data-for="seeker" hidden>
            <p class="form__sec">{!! __('What you’re looking for') !!}</p>
            <fieldset class="form__full"><legend>{!! __('I want to') !!}</legend><div class="picks"><label class="pick"><input type="radio" name="looking" value="short"><span>{!! __('Book a short stay') !!}</span></label><label class="pick"><input type="radio" name="looking" value="long"><span>{!! __('Rent long-term') !!}</span></label><label class="pick"><input type="radio" name="looking" value="buy"><span>{!! __('Buy') !!}</span></label></div></fieldset>
            <label class="field"><span>{!! __('City') !!}</span><select name="city"><option value="">{!! __('Any city') !!}</option><option value="Skopje">{!! __('Skopje') !!}</option><option value="Ohrid">{!! __('Ohrid') !!}</option><option value="Bitola">{!! __('Bitola') !!}</option></select></label>
            <label class="field"><span>{!! __('Bedrooms') !!}</span><select name="bedrooms"><option value="">{!! __('Any') !!}</option><option value="Studio">{!! __('Studio') !!}</option><option>1</option><option>2</option><option>3+</option></select></label>
            <label class="field"><span data-budget-label>{!! __('Budget (€ per month)') !!}</span><input name="budget" type="number" min="0" inputmode="numeric" placeholder="e.g. 600"></label>
            <label class="field"><span data-date-label>{!! __('Move-in date') !!}</span><input name="date" type="date"></label>
            <fieldset class="form__full"><legend>{!! __('Must-haves') !!}</legend><div class="picks"><label class="pick"><input type="checkbox" name="needs[]" value="furnished"><span>{!! __('Furnished') !!}</span></label><label class="pick"><input type="checkbox" name="needs[]" value="parking"><span>{!! __('Parking') !!}</span></label><label class="pick"><input type="checkbox" name="needs[]" value="balcony"><span>{!! __('Balcony') !!}</span></label><label class="pick"><input type="checkbox" name="needs[]" value="pets"><span>{!! __('Pet friendly') !!}</span></label><label class="pick"><input type="checkbox" name="needs[]" value="self-checkin"><span>{!! __('Self check-in') !!}</span></label></div></fieldset>
          </div>
          <div class="form__role form__full" data-for="investor" hidden>
            <p class="form__sec">{!! __('Your investment') !!}</p>
            <label class="field"><span>{!! __('Capital to invest') !!}</span><select name="capital"><option value="">{!! __('Choose a range') !!}</option><option value="Under €50,000">{!! __('Under €50,000') !!}</option><option>€50,000 – €150,000</option><option>€150,000 – €500,000</option><option value="Over €500,000">{!! __('Over €500,000') !!}</option></select></label>
            <label class="field"><span>{!! __('When do you want to start?') !!}</span><select name="timeline"><option value="">{!! __('Choose') !!}</option><option value="Now">{!! __('Now') !!}</option><option value="In the next 3 months">{!! __('In the next 3 months') !!}</option><option value="In 6–12 months">{!! __('In 6–12 months') !!}</option><option value="Just exploring">{!! __('Just exploring') !!}</option></select></label>
            <fieldset class="form__full"><legend>{!! __('I’m interested in') !!}</legend><div class="picks"><label class="pick"><input type="checkbox" name="interests[]" value="rent-sell"><span>{!! __('Buying to rent and sell') !!}</span></label><label class="pick"><input type="checkbox" name="interests[]" value="renovate"><span>{!! __('Buying to renovate') !!}</span></label><label class="pick"><input type="checkbox" name="interests[]" value="new-build"><span>{!! __('Furnishing a new-build unit') !!}</span></label><label class="pick"><input type="checkbox" name="interests[]" value="furnish"><span>{!! __('Furnished flats to rent out') !!}</span></label><label class="pick"><input type="checkbox" name="interests[]" value="build"><span>{!! __('Construction') !!}</span></label><label class="pick"><input type="checkbox" name="interests[]" value="not-sure"><span>{!! __('Not sure yet') !!}</span></label></div></fieldset>
            <fieldset class="form__full"><legend>{!! __('Do you already own a unit in North Macedonia?') !!}</legend><div class="picks"><label class="pick"><input type="radio" name="owns" value="yes"><span>{!! __('Yes') !!}</span></label><label class="pick"><input type="radio" name="owns" value="no"><span>{!! __('Not yet') !!}</span></label></div></fieldset>
          </div>
          <label class="field"><span>{!! __('Preferred call time') !!}</span><input name="call_time" placeholder="{{ __('Weekday mornings') }}"></label>
          <label class="field"><span>{!! __('Language') !!}</span><select name="language"><option value="">{!! __('EN / MK') !!}</option><option value="English">{!! __('English') !!}</option><option value="Macedonian" @selected(app()->getLocale() === 'mk')>{!! __('Macedonian') !!}</option></select></label>
          <label class="field form__full"><span>{!! __('Message') !!}</span><textarea name="message" rows="4" placeholder="{{ __('Anything we should know') }}"></textarea></label>
          <input type="hidden" name="about">
          <label class="check form__full"><input type="checkbox" name="consent" required> <span>{!! __('I agree to be contacted about my inquiry') !!}</span></label>
          <p class="form__err form__full" id="form-err" role="alert" hidden></p>
          <div class="form__full"><button class="btn btn--navy" type="submit">{!! __('Send inquiry') !!}</button></div>
        </form>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
