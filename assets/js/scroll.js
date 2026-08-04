/* ==========================================================
   Smooth scroll for the hero "Scroll down" button
========================================================== */

document.querySelector('.hero__scroll').addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector('#better-food').scrollIntoView({ behavior: 'smooth' });
});
