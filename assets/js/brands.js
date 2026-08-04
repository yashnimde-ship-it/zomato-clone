/* ==========================================================
   Brands — Scroll Reveal
========================================================== */

const brands = document.querySelector('.brands');

if (brands) {
    const observer = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        brands.classList.add('brands--visible');
        observer.unobserve(entries[0].target);
    }, { threshold: 0.15 });

    observer.observe(brands);
}
