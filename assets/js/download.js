/* ==========================================================
   DOWNLOAD.JS  —  Section 6 scroll reveal
========================================================== */

const download = document.querySelector('.download');

if (download) {

    const prefersReducedMotion =
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observer = new IntersectionObserver((entries) => {

        entries.forEach((entry) => {

            if (!entry.isIntersecting) return;

            download.classList.add('download--visible');
            observer.unobserve(entry.target);

            if (prefersReducedMotion) {
                download.classList.add('download--floating');
                download.classList.add('download--settled');
                return;
            }

            // Buttons done at ~930ms — reset to fast hover transition at 1100ms
            setTimeout(() => {
                download.classList.add('download--settled');
            }, 1100);

            // Phone settles at 1200ms, QR screen at 1900ms — start float at 2000ms
            setTimeout(() => {
                download.classList.add('download--floating');
            }, 2000);

        });

    }, { threshold: 0.15 });

    observer.observe(download);

}
