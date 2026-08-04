/* ==========================================================
   Animations — Scroll Reveal + Parallax
========================================================== */

/* ==========================================================
   Better Food — Parallax + Scroll Reveal
========================================================== */

document.addEventListener('DOMContentLoaded', () => {

    const betterFood = document.querySelector('.better-food');
    if (!betterFood) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const parallaxItems = betterFood.querySelectorAll('.better-food__parallax');

    const SPEED_MAP = {
        'better-food__burger-wrap':       10,
        'better-food__pizza-wrap':        12,
        'better-food__momos-wrap':         9,
        'better-food__mint-wrap':          6,
        'better-food__tomato-left-wrap':   5,
        'better-food__tomato-right-wrap':  5,
        'better-food__curve-wrap':         3,
    };

    function getSpeed(el) {
        for (const cls in SPEED_MAP) {
            if (el.classList.contains(cls)) return SPEED_MAP[cls];
        }
        return 4;
    }

    const target  = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let rafId     = null;
    let entryDone = false;

    function parallaxTick() {
        current.x += (target.x - current.x) * 0.08;
        current.y += (target.y - current.y) * 0.08;

        parallaxItems.forEach((el) => {
            const s = getSpeed(el);
            el.style.transform = `translate3d(${current.x * s}px, ${current.y * s}px, 0)`;
        });

        const settled =
            Math.abs(target.x - current.x) < 0.0008 &&
            Math.abs(target.y - current.y) < 0.0008;

        rafId = settled ? null : requestAnimationFrame(parallaxTick);
    }

    function kickParallax() {
        if (!rafId) rafId = requestAnimationFrame(parallaxTick);
    }

    if (!prefersReducedMotion) {
        betterFood.addEventListener('mousemove', (e) => {
            if (!entryDone) return;
            const rect = betterFood.getBoundingClientRect();
            target.x = (e.clientX - rect.left  - rect.width  / 2) / (rect.width  / 2);
            target.y = (e.clientY - rect.top   - rect.height / 2) / (rect.height / 2);
            kickParallax();
        });

        betterFood.addEventListener('mouseleave', () => {
            if (!entryDone) return;
            target.x = 0;
            target.y = 0;
            kickParallax();
        });
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            betterFood.classList.add('better-food--visible');
            observer.unobserve(entry.target);

            if (prefersReducedMotion) {
                betterFood.classList.add('better-food--floating');
                return;
            }

            /* Longest entry: 0.7s delay + 0.8s duration = 1.5s.
               Remove transition after it settles so rAF parallax
               can take over without fighting CSS. */
            setTimeout(() => {
                parallaxItems.forEach((el) => { el.style.transition = 'none'; });
                betterFood.classList.add('better-food--floating');
                entryDone = true;
            }, 1600);
        });
    }, { threshold: 0.25 });

    observer.observe(betterFood);

});

/* ==========================================================
   Waiting — Scroll Reveal
========================================================== */

const waiting = document.querySelector('.waiting');

if (waiting) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            waiting.classList.add('waiting--visible');
            observer.unobserve(entry.target);

            if (prefersReducedMotion) {
                waiting.classList.add('waiting--floating');
                return;
            }

            /* Longest entry: 0.65s delay + 0.7s duration = 1.35s */
            setTimeout(() => {
                waiting.classList.add('waiting--floating');
            }, 1500);
        });
    }, { threshold: 0.2 });

    observer.observe(waiting);
}

/* ==========================================================
   Gold — Scroll Reveal
========================================================== */

const gold = document.querySelector('.gold');

if (gold) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            gold.classList.add('gold--visible');
            observer.unobserve(entry.target);

            if (prefersReducedMotion) {
                gold.classList.add('gold--floating');
                gold.classList.add('gold--settled');
                return;
            }

            /* Coins longest entry: 0.6s delay + 0.8s = 1.4s */
            setTimeout(() => {
                gold.classList.add('gold--floating');
            }, 1600);

            /* Benefits longest: 1.05s delay + 0.7s = 1.75s */
            setTimeout(() => {
                gold.classList.add('gold--settled');
            }, 2100);
        });
    }, { threshold: 0.15 });

    observer.observe(gold);
}
