/* ==========================================================
   Footer — Scroll Reveal (mobile entry animations)
========================================================== */

(function () {
    const footer = document.querySelector('.footer');
    if (!footer) return;

    const observer = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        footer.classList.add('footer--visible');
        observer.unobserve(footer);
    }, { threshold: 0.05 });

    observer.observe(footer);
}());
