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

// Article scroll depth tracking
document.addEventListener('DOMContentLoaded', () => {
  const article = document.querySelector('.article-reading-body');

  if (!article) return;

  const milestones = [25, 50, 75, 90];
  const recorded = new Set();

  function trackScroll() {
    if (typeof window.umami?.track !== 'function') return;

    const rect = article.getBoundingClientRect();

    if (rect.height <= 0) return;

    const depth = Math.min(
      100,
      Math.max(0, (window.innerHeight - rect.top) / rect.height * 100)
    );

    milestones.forEach(percent => {
      if (depth >= percent && !recorded.has(percent)) {
        recorded.add(percent);

        window.umami.track('article-scroll', {
          depth: percent
        });
      }
    });
  }

  window.addEventListener('scroll', trackScroll, {
    passive: true
  });
});
