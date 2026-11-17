/* Reveal cards as they enter the scroll area, including cards added after sign-in. */
(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const selector = '.hero,.card,.section-heading,.message,.auth-card,.connection-section,.document-page details,[data-owner-panel] > h3,[data-owner-panel] .row';
  const seen = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!reducedMotion.matches) entry.target.animate?.(
        [{ opacity: .32, transform: 'translateY(22px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 480, easing: 'cubic-bezier(.2,.7,.2,1)' }
      );
    }
  }, { threshold: 0, rootMargin: '0px 0px -32px 0px' });

  function observe(node) {
    if (!(node instanceof Element)) return;
    const cards = [...node.querySelectorAll(selector)];
    if (node.matches(selector)) cards.unshift(node);
    for (const card of cards) {
      if (seen.has(card)) continue;
      seen.add(card);
      observer.observe(card);
    }
  }

  observe(document.body);
  new MutationObserver(changes => {
    for (const change of changes) for (const node of change.addedNodes) observe(node);
  }).observe(document.body, { childList: true, subtree: true });
})();

(() => {
  const progress = document.getElementById('scrollProgress');
  if (!progress) return;
  let scheduled = false;
  function paint() {
    scheduled = false;
    const scroller = document.scrollingElement;
    const maximum = scroller.scrollHeight - scroller.clientHeight;
    progress.style.transform = 'scaleX(' + (maximum > 0 ? scroller.scrollTop / maximum : 0) + ')';
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(paint);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  new ResizeObserver(schedule).observe(document.body);
  schedule();
})();

(() => {
  const backdrop = document.querySelector('.overline-atmosphere');
  if (!backdrop || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let pending = false;
  window.addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      backdrop.style.setProperty('--scroll-shift', (window.scrollY * .34 % 480) + 'px');
    });
  }, { passive: true });
})();
