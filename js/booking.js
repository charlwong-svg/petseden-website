// Book Online page: links the embedded booking form (pets-eden-crm.netlify.app/book)
// to this page.
//
// 1. Passes ?service=... from this page's address on to the form, so a link such
//    as /book-online1/?service=tartar opens the form with that service picked.
// 2. Listens for the form's "request sent" message and hands it to Google Tag
//    Manager as a "booking_request" event, which fires the Google Ads
//    conversions. The message holds only the services picked, never the
//    customer's name, phone or address.
//
// This lives in its own file, not in GTM or an inline <script>, because the
// site's Content-Security-Policy (netlify.toml) only runs scripts served from
// this site or Google's tag domains.
(function () {
  var BOOKING_ORIGIN = 'https://pets-eden-crm.netlify.app';

  var iframe = document.getElementById('booking-iframe');
  var service = new URLSearchParams(window.location.search).get('service');
  if (iframe && service && /^[a-z-]{1,30}$/.test(service)) {
    var src = new URL(iframe.getAttribute('src'));
    src.searchParams.set('service', service);
    iframe.setAttribute('src', src.toString());
    var fallbackLink = document.querySelector('#booking-iframe-fallback a[href^="' + BOOKING_ORIGIN + '"]');
    if (fallbackLink) fallbackLink.setAttribute('href', src.toString());
  }

  window.addEventListener('message', function (e) {
    if (e.origin !== BOOKING_ORIGIN) return;
    var d = e.data;
    if (!d || d.type !== 'petseden:booking_request') return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'booking_request',
      booking_has_grooming: d.hasGrooming ? 'true' : 'false',
      booking_has_tartar: d.hasTartar ? 'true' : 'false',
      booking_appt_type: String(d.apptType || '')
    });
  });
})();
