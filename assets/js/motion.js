/* ComuniCA — Controlador de movimento, parallax, tilt e scroll reveal. */
(() => {
    const root = document.documentElement, stage = document.getElementById('heroStage'), toggle = document.getElementById('motionToggle');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover:hover) and (pointer:fine)');
    const progress = new Map(), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    let override = null;
    try {
        let pref = localStorage.getItem('comunica-motion');
        if (pref === 'off')
            override = false;
        else if (pref === 'on')
            override = true;
    }
    catch { }
    let enabled = false, raf = 0, stageVisible = true, visible = new Set(), pointerX = 0, pointerY = 0;
    const cards = [...document.querySelectorAll('.feature')], visuals = [...document.querySelectorAll('.visual')];
    const reveal = [...document.querySelectorAll('.intro .wrap,.section-head,.feature,.personal-inner,.end .wrap')];
    window.comunicaMotion = { get enabled() {
            return enabled;
        }, progress };
    let observer;
    function update() {
        enabled = override === null ? !reduced.matches && navigator.connection?.saveData !== true : override;
        root.classList.toggle('motion-off', !enabled);
        root.classList.toggle('motion-on', enabled);
        toggle.setAttribute('aria-pressed', String(!enabled));
        toggle.querySelector('.motion-label').textContent = enabled ? 'Pausar efeitos' : 'Ativar efeitos';
        toggle.querySelector('.motion-icon').textContent = enabled ? 'Ⅱ' : '▷';
        if (!enabled) {
            reveal.forEach(el => el.classList.add('in'));
            resetStage();
            cards.forEach(el => {
                el.style.removeProperty('--card-rx');
                el.style.removeProperty('--card-ry');
            });
            visuals.forEach(el => el.style.removeProperty('--mock-y'));
        }
        window.dispatchEvent(new Event('comunica:motion'));
        schedule();
    }
    function resetStage() {
        pointerX = pointerY = 0;
        for (const name of ['--rx', '--ry', '--sx', '--sy', '--scroll'])
            stage.style.removeProperty(name);
    }
    function schedule() {
        if (enabled && !raf && !document.hidden)
            raf = requestAnimationFrame(draw);
    }
    function draw() {
        raf = 0;
        if (!enabled || document.hidden)
            return;
        const h = innerHeight;
        if (stageVisible) {
            const r = stage.getBoundingClientRect();
            const p = clamp((h - r.top) / (h + r.height));
            progress.set('hero', p);
            const dy = clamp((h / 2 - (r.top + r.height / 2)) * .16, -35, 35);
            stage.style.setProperty('--scroll', dy + 'px');
            stage.style.setProperty('--rx', (-pointerY * 7) + 'deg');
            stage.style.setProperty('--ry', (pointerX * 9) + 'deg');
            stage.style.setProperty('--sx', (pointerX * 17) + 'px');
            stage.style.setProperty('--sy', (pointerY * 14) + 'px');
        }
        for (const el of visible) {
            if (el === stage)
                continue;
            const r = el.getBoundingClientRect();
            el.style.setProperty('--mock-y', clamp((h / 2 - r.top - r.height / 2) * .022, -11, 11) + 'px');
        }
    }
    if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('in');
                    observer.unobserve(e.target);
                }
            });
        }, { threshold: .06 });
        reveal.forEach((el, i) => {
            el.classList.add('reveal');
            if (el.classList.contains('feature'))
                el.style.setProperty('--delay', (i % 2) * 70 + 'ms');
            observer.observe(el);
        });
        root.classList.add('motion-ready');
        const viewport = new IntersectionObserver(es => {
            es.forEach(e => {
                if (e.target === stage) {
                    stageVisible = e.isIntersecting;
                    stage.classList.toggle('in-view', stageVisible);
                }
                if (e.isIntersecting)
                    visible.add(e.target);
                else
                    visible.delete(e.target);
            });
            schedule();
        }, { rootMargin: '50px' });
        [stage, ...visuals].forEach(el => viewport.observe(el));
    }
    else {
        stage.classList.add('in-view');
        visuals.forEach(x => visible.add(x));
    }
    stage.addEventListener('pointermove', e => {
        if (!enabled || !fine.matches || e.pointerType === 'touch')
            return;
        const r = stage.getBoundingClientRect();
        pointerX = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1);
        pointerY = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
        schedule();
    }, { passive: true });
    stage.addEventListener('pointerleave', () => {
        pointerX = pointerY = 0;
        schedule();
    });
    cards.forEach(card => {
        card.addEventListener('pointermove', e => {
            if (!enabled || !fine.matches || e.pointerType === 'touch')
                return;
            const r = card.getBoundingClientRect();
            card.style.setProperty('--card-rx', clamp((.5 - (e.clientY - r.top) / r.height) * 5, -2.5, 2.5) + 'deg');
            card.style.setProperty('--card-ry', clamp(((e.clientX - r.left) / r.width - .5) * 6, -3, 3) + 'deg');
        }, { passive: true });
        card.addEventListener('pointerleave', () => {
            card.style.removeProperty('--card-rx');
            card.style.removeProperty('--card-ry');
        });
    });
    toggle.addEventListener('click', () => {
        override = !enabled;
        try {
            localStorage.setItem('comunica-motion', override ? 'on' : 'off');
        }
        catch { }
        update();
    });
    reduced.addEventListener?.('change', () => {
        override = null;
        update();
    });
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    update();
})();
