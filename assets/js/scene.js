/* ComuniCA — Cena WebGL opcional; utiliza Three.js e o controlador de movimento. */
/* V4 / Three.js: an art-directed scene with scroll-led camera, sculpted speech
   objects, orbital paths, and feature-aware color. Lazily creates WebGL only
   near the viewport; no interaction overlay, and no work in hidden tabs. */
(async () => {
    const M = window.comunicaMotion;
    if (!M)
        return;
    const specs = [['hero', '#heroStage']].map(([key, sel]) => ({ key, host: document.querySelector(sel), visible: false, view: null })).filter(s => s.host);
    const mobile = matchMedia('(max-width:800px)'), saveData = navigator.connection?.saveData === true;
    let THREE = null, loading = null, unavailable = false, raf = 0, last = 0;
    const palette = { home: 0xf4c7ab, categories: 0xb8d8ba, phrases: 0xd8c8e8, mostUsed: 0xbfd7ea, routine: 0xf9e79f, emergency: 0xf4b8c5, profile: 0xd8c8e8, manage: 0xb8d8ba };
    const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
    function shouldRun() {
        return M.enabled && !document.hidden && !unavailable && specs.some(x => x.visible);
    }
    async function getThree() {
        if (THREE)
            return THREE;
        if (!loading)
            loading = import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.min.js').then(t => THREE = t).catch(() => {
                unavailable = true;
                document.documentElement.dataset.three = 'unavailable';
                return null;
            });
        return loading;
    }
    async function ensure() {
        if (!shouldRun())
            return;
        const t = await getThree();
        if (!t || !shouldRun())
            return;
        for (const item of specs) {
            if (item.visible && !item.view && !item.failed) {
                try {
                    item.view = makeScene(item);
                    document.documentElement.dataset.three = 'active';
                }
                catch (e) {
                    item.failed = true;
                    console.info('Three.js: modo visual estático nesta cena.', e.message);
                }
            }
        }
        if (!raf && specs.some(x => x.visible && x.view))
            raf = requestAnimationFrame(frame);
    }
    function frame(now) {
        raf = 0;
        if (!shouldRun())
            return;
        const fps = mobile.matches ? 30 : 60;
        if (now - last >= 1000 / fps - 2) {
            const dt = last ? Math.min(.06, (now - last) / 1000) : .033;
            last = now;
            specs.forEach(s => {
                if (s.visible && s.view && !s.view.lost)
                    s.view.draw(now * .001, dt);
            });
        }
        if (specs.some(x => x.visible && x.view && !x.view.lost))
            raf = requestAnimationFrame(frame);
    }
    function stop() {
        if (raf) {
            cancelAnimationFrame(raf);
            raf = 0;
        }
        last = 0;
    }
    const io = new IntersectionObserver(es => {
        es.forEach(e => {
            const s = specs.find(x => x.host === e.target);
            s.visible = e.isIntersecting;
        });
        if (shouldRun())
            void ensure();
        else
            stop();
    }, { rootMargin: '70px', threshold: 0 });
    specs.forEach(x => io.observe(x.host));
    document.addEventListener('visibilitychange', () => {
        if (document.hidden)
            stop();
        else
            void ensure();
    });
    window.addEventListener('comunica:motion', () => {
        if (!M.enabled)
            stop();
        else
            void ensure();
    });
    // Respect the data-saver preference on initial load, while allowing the user
    // to explicitly enable effects later using the motion switch.
    // Data-saving preference is handled by the shared motion switch.
    function makeScene(item) {
        const { host, key } = item;
        const dark = key === 'story' || key === 'phrase';
        const canvas = document.createElement('canvas');
        canvas.className = 'three-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        // WebGL2 is required by current Three.js; do not insert a dead canvas.
        const gl = canvas.getContext('webgl2', { alpha: true, antialias: !mobile.matches, powerPreference: 'low-power', premultipliedAlpha: true });
        if (!gl)
            throw new Error('WebGL2 indisponível');
        const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: !mobile.matches, powerPreference: 'low-power' });
        host.prepend(canvas);
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile.matches ? 1.15 : 1.6));
        renderer.setClearColor(0, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = dark ? 1.25 : 1.1;
        const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(37, 1, .1, 70);
        camera.position.set(0, 0, 14);
        scene.add(new THREE.HemisphereLight(0xfff5eb, 0x9b6d84, 2.2));
        const light = new THREE.DirectionalLight(0xfff3de, 3.5);
        light.position.set(-4, 6, 8);
        scene.add(light);
        const fill = new THREE.DirectionalLight(0xe4d5ff, 2.1);
        fill.position.set(6, 1, -4);
        scene.add(fill);
        const glow = new THREE.PointLight(0xffa450, 35, 18, 2);
        glow.position.set(2, -2, 5);
        scene.add(glow);
        const world = new THREE.Group();
        scene.add(world);
        const objects = [];
        const colors = [0xf4c7ab, 0xd8c8e8, 0xb8d8ba, 0xbfd7ea, 0xf9e79f, 0xf4b8c5];
        const mats = colors.map(color => new THREE.MeshPhysicalMaterial({ color, roughness: .28, metalness: .04, clearcoat: 1, clearcoatRoughness: .12 }));
        const creme = new THREE.MeshStandardMaterial({ color: 0xfff4e5, roughness: .4 });
        function bubbleGeometry() {
            const s = new THREE.Shape();
            s.moveTo(-.9, -.68);
            s.quadraticCurveTo(-1.18, -.68, -1.18, -.38);
            s.lineTo(-1.18, .38);
            s.quadraticCurveTo(-1.18, .68, -.88, .68);
            s.lineTo(.88, .68);
            s.quadraticCurveTo(1.18, .68, 1.18, .38);
            s.lineTo(1.18, -.38);
            s.quadraticCurveTo(1.18, -.68, .88, -.68);
            s.lineTo(.12, -.68);
            s.lineTo(-.44, -1.06);
            s.lineTo(-.39, -.68);
            s.closePath();
            const g = new THREE.ExtrudeGeometry(s, { depth: .15, bevelEnabled: true, bevelSegments: 3, bevelSize: .10, bevelThickness: .09, curveSegments: 10, steps: 1 });
            g.center();
            return g;
        }
        function heartGeometry() {
            const h = new THREE.Shape();
            h.moveTo(0, -.65);
            h.bezierCurveTo(-.12, -.54, -.77, -.1, -.77, .3);
            h.bezierCurveTo(-.77, .76, -.27, .83, 0, .46);
            h.bezierCurveTo(.27, .83, .77, .76, .77, .3);
            h.bezierCurveTo(.77, -.1, .12, -.54, 0, -.65);
            h.closePath();
            const geo = new THREE.ExtrudeGeometry(h, { depth: .16, bevelEnabled: true, bevelThickness: .12, bevelSize: .085, bevelSegments: 5, curveSegments: 22, steps: 1 });
            geo.center();
            return geo;
        }
        const bubbleGeo = bubbleGeometry(), sphereGeo = new THREE.SphereGeometry(.11, 20, 14), ringGeo = new THREE.TorusGeometry(.65, .105, 20, 64), heartGeo = heartGeometry();
        const heartMat = new THREE.MeshStandardMaterial({ color: 0xdc551c, roughness: .64, metalness: 0 });
        function bubble(mat) {
            const g = new THREE.Group();
            g.add(new THREE.Mesh(bubbleGeo, mat));
            for (let j = 0; j < 3; j++) {
                const dot = new THREE.Mesh(sphereGeo, creme);
                dot.position.set((j - 1) * .32, .11, .21);
                g.add(dot);
            }
            return g;
        }
        function wave(mat) {
            const g = new THREE.Group();
            for (let i = 0; i < 5; i++) {
                const h = [.36, .74, 1.12, .74, .36][i];
                const bar = new THREE.Mesh(new THREE.CapsuleGeometry(.095, h, 4, 8), mat);
                bar.position.x = (i - 2) * .27;
                g.add(bar);
            }
            return g;
        }
        // Place large, recognizable communication motifs at the edge of the handset.
        const count = mobile.matches ? 5 : 7;
        for (let i = 0; i < count; i++) {
            const mat = mats[i % 6], type = i % 4;
            const g = type === 0 ? bubble(mat) : type === 1 ? wave(mat) : new THREE.Mesh(type === 2 ? ringGeo : heartGeo, type === 2 ? mat : heartMat);
            const a = i * Math.PI * 2 / count + .32;
            const radius = i % 2 ? 3.8 : 4.5;
            const size = type === 0 ? .43 : type === 1 ? .62 : type === 3 ? .47 : .56;
            g.scale.setScalar(size);
            world.add(g);
            objects.push({ g, a, radius, size, depth: (i % 3) * .6 - .4, twist: i % 2 ? 1 : -1 });
        }
        // Fine, curved orbit traces rather than an indiscriminate cloud of particles.
        const orbitMat = new THREE.LineBasicMaterial({ color: dark ? 0xffcf95 : 0xc99478, transparent: true, opacity: dark ? .36 : .24 });
        const orbits = new THREE.Group();
        world.add(orbits);
        for (let j = 0; j < 3; j++) {
            const points = [];
            for (let i = 0; i <= 96; i++) {
                const a = i / 96 * Math.PI * 2;
                points.push(new THREE.Vector3(Math.cos(a) * (3.8 + j * .34), Math.sin(a) * (2.8 + j * .22), Math.sin(a * 1.0 + j) * .72 - 1));
            }
            const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), orbitMat);
            line.rotation.z = j * .27 - .2;
            orbits.add(line);
        }
        const dotN = mobile.matches ? 27 : 62, pos = new Float32Array(dotN * 3);
        for (let i = 0; i < dotN; i++) {
            const a = i * 2.39996, r = 2.9 + Math.sqrt((i + 1) / dotN) * 2.5;
            pos[i * 3] = Math.cos(a) * r;
            pos[i * 3 + 1] = Math.sin(a) * r;
            pos[i * 3 + 2] = -1.2 + (i % 5) * .24;
        }
        const pg = new THREE.BufferGeometry();
        pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: dark ? 0xffdc9f : 0xd79a83, size: dark ? .05 : .045, transparent: true, opacity: .64 }));
        scene.add(dust);
        let aspect = 1, px = 0, py = 0, p = 0, elapsed = 0;
        const color = new THREE.Color(), target = new THREE.Color();
        let lost = false;
        function resize() {
            const w = host.clientWidth, h = host.clientHeight;
            if (!w || !h)
                return;
            aspect = w / h;
            camera.aspect = aspect;
            camera.updateProjectionMatrix();
            renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile.matches ? 1.15 : 1.6));
            renderer.setSize(w, h, false);
        }
        const ro = new ResizeObserver(resize);
        ro.observe(host);
        resize();
        host.addEventListener('pointermove', e => {
            if (e.pointerType === 'touch')
                return;
            const r = host.getBoundingClientRect();
            px = clamp((e.clientX - r.left) / r.width - .5, -.5, .5);
            py = clamp((e.clientY - r.top) / r.height - .5, -.5, .5);
        }, { passive: true });
        host.addEventListener('pointerleave', () => {
            px = 0;
            py = 0;
        });
        canvas.addEventListener('webglcontextlost', e => {
            e.preventDefault();
            lost = true;
            canvas.style.visibility = 'hidden';
        });
        canvas.addEventListener('webglcontextrestored', () => {
            lost = false;
            canvas.style.visibility = '';
            void ensure();
        });
        const smooth = (v, t, dt, k = 5) => v + (t - v) * (1 - Math.exp(-dt * k));
        return { get lost() {
                return lost;
            }, draw(t, dt) {
                if (lost)
                    return;
                elapsed += dt;
                p = smooth(p, M.progress.get(key) || 0, dt, 7);
                const arc = Math.sin(p * Math.PI), xRatio = clamp(aspect * 1.25, .58, 1.25);
                // Scroll controls camera depth, orbit opening, tilt and the rhythm of each motif.
                camera.position.x = smooth(camera.position.x, px * .62 + Math.sin(p * Math.PI * 2) * .22, dt);
                camera.position.y = smooth(camera.position.y, -py * .55 + (p - .5) * .8, dt);
                camera.position.z = smooth(camera.position.z, 14.8 - arc * 1.4, dt);
                camera.lookAt(0, 0, 0);
                world.rotation.z = smooth(world.rotation.z, (p - .5) * .55, dt);
                world.rotation.y = smooth(world.rotation.y, px * .55 + (p - .5) * .3, dt);
                world.rotation.x = smooth(world.rotation.x, -py * .4 + arc * .15, dt);
                const feature = key === 'story' ? (p < 1 / 3 ? 'home' : p < 2 / 3 ? 'categories' : 'phrases') : key === 'feature' ? M.feature : key === 'phrase' ? 'phrases' : 'home';
                target.setHex(palette[feature] || palette.home);
                color.lerp(target, 1 - Math.exp(-dt * 3));
                glow.color.copy(color);
                glow.intensity = 26 + arc * 30;
                objects.forEach(({ g, a, radius, size, depth, twist }, i) => {
                    const theta = a + (p - .5) * .5 + Math.sin(elapsed * .45 + a) * .035;
                    const r = radius * (.86 + arc * .18);
                    g.position.set(Math.cos(theta) * r * xRatio, Math.sin(theta) * r * (aspect < .8 ? 1.28 : .88) + Math.sin(elapsed * .7 + a) * .12, depth + arc * .6);
                    if (i % 4 === 3) {
                        g.rotation.set(.12 + Math.sin(elapsed * .65 + a) * .12, .22 * Math.sin(elapsed * .5 + a) + p * .28, -.18 + Math.sin(elapsed * .45 + a) * .12 - p * .14);
                    }
                    else {
                        g.rotation.set(.2 * Math.sin(elapsed * .5 + a) + p * .45, elapsed * .12 * twist + p * 1.1, a * .42 - p * .65);
                    }
                    g.scale.setScalar(size * (.88 + arc * .2));
                });
                orbits.rotation.z = -p * .45;
                dust.rotation.z = p * .58 + elapsed * .018;
                renderer.render(scene, camera);
            } };
    }
})();
