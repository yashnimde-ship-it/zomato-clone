/* ==========================================================
   Brands Carousel — Mobile Only
   Infinite auto-scroll via requestAnimationFrame.
   Pauses on touch; resumes after 900ms of inactivity.
========================================================== */

(function () {

    if (!window.matchMedia('(max-width: 768px)').matches) return;

    const grid = document.querySelector('.brands__grid');
    if (!grid) return;

    const origCards = Array.from(
        grid.querySelectorAll('.brands__card:not(.brands__card--clone)')
    );
    if (origCards.length === 0) return;

    /* Snapshot scroll width before cloning */
    const preCloneWidth = grid.scrollWidth;

    /* Clone cards for seamless infinite loop.
       When scrollLeft reaches the end of the original set,
       we silently reset — creating a perfect loop. */
    origCards.forEach((card) => {
        const clone = card.cloneNode(true);
        clone.classList.add('brands__card--clone');

        /* Remove clones from the accessibility tree */
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a, button').forEach((el) => {
            el.setAttribute('tabindex', '-1');
        });

        grid.appendChild(clone);
    });

    const SPEED = 0.55;     /* px per frame at 60fps ≈ 33px/s */

    let isPaused    = false;
    let resumeTimer = null;
    let loopWidth   = 0;
    let rafId       = null;

    /* Animation tick */
    function tick() {
        if (!isPaused) {
            grid.scrollLeft += SPEED;

            /* Seamless reset once we've scrolled one full card set */
            if (grid.scrollLeft >= loopWidth) grid.scrollLeft -= loopWidth;

            /* Guard against negative scrollLeft from manual back-drag */
            if (grid.scrollLeft < 0) grid.scrollLeft += loopWidth;
        }

        rafId = requestAnimationFrame(tick);
    }

    function pause() {
        isPaused = true;
        clearTimeout(resumeTimer);
    }

    function scheduleResume(delay) {
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(() => { isPaused = false; }, delay || 900);
    }

    /* Touch events */
    grid.addEventListener('touchstart',   pause,                                    { passive: true });
    grid.addEventListener('touchend',     () => { scheduleResume(900); },           { passive: true });
    grid.addEventListener('touchcancel',  () => { scheduleResume(900); },           { passive: true });

    /* Mouse drag (dev-tools device emulation) */
    grid.addEventListener('mousedown',    pause);
    window.addEventListener('mouseup',    () => { scheduleResume(600); });

    /* Wait two frames for the browser to lay out cloned nodes,
       then measure loopWidth and start the animation. */
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            loopWidth = grid.scrollWidth - preCloneWidth;
            if (loopWidth <= 0) return;
            tick();
        });
    });

}());
