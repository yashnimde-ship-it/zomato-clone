/* ==========================================================
   STICKY APP BAR
   Slides up once when the better-food section enters the
   viewport. Stays visible for the rest of the scroll session.
   CSS hides the bar on desktop — no width check needed here.
========================================================== */

(function () {

    var appBar = document.getElementById('appBar');
    if (!appBar) return;

    var trigger = document.getElementById('better-food');
    if (!trigger) return;

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            appBar.classList.add('app-bar--visible');
            appBar.setAttribute('aria-hidden', 'false');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.08 });

    observer.observe(trigger);

}());
