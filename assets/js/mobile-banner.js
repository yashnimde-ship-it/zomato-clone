/* ==========================================================
   Mobile Sticky Banner — Show after hero scrolls out of view
========================================================== */

const hero = document.querySelector('.hero');
const banner = document.querySelector('.mobile-app-banner');

window.addEventListener('scroll', () => {
    if (window.innerWidth > 768) return;

    if (window.scrollY > hero.offsetHeight - 100) {
        banner.classList.add('show');
    } else {
        banner.classList.remove('show');
    }
});
