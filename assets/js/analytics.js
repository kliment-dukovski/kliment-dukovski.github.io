document.addEventListener('DOMContentLoaded', () => {
  const matches = (host, domain) =>
    host === domain || host.endsWith('.' + domain);

  document.querySelectorAll('a[href]').forEach(link => {
    // Preserve existing custom events.
    if (link.hasAttribute('data-umami-event')) return;

    const url = new URL(link.href, window.location.href);
    const host = url.hostname.toLowerCase();

    // Ignore internal links and non-web links.
    if (!['http:', 'https:'].includes(url.protocol)) return;
    if (matches(host, 'klimentdukovski.com')) return;

    let event = 'outbound-click';

    if (matches(host, 'github.com')) {
      event = 'github-click';
    } else if (matches(host, 'linkedin.com')) {
      event = 'contact-linkedin';
    } else if ([
      'finder.com',
      'cryptonews.com',
      'finbold.com',
      'valuewalk.com',
      '99bitcoins.com',
      'readwrite.com',
      'insidebitcoins.com'
    ].some(domain => matches(host, domain))) {
      event = 'publication-click';
    } else if ([
      'amazon.com',
      'amazon.co.uk',
      'amzn.to',
      'kobo.com',
      'books2read.com',
      'barnesandnoble.com',
      'books.apple.com'
    ].some(domain => matches(host, domain))) {
      event = 'book-retailer-click';
    }

    link.setAttribute('data-umami-event', event);
    link.setAttribute(
      'data-umami-event-destination',
      url.origin + url.pathname
    );
  });
});
