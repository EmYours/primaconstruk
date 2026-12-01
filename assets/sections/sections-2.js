/**
 * Second batch of homepage sections, built for review (switched in
 * assets/site-sections.js): render to reality, walk through L Residence,
 * find your style, behind the walls, build diary.
 *
 * Sample content is labelled on the page. Replace it here when the studio
 * supplies the real material:
 *   - REALITY: a render and a finished photo taken from the same angle
 *   - WALKTHROUGH: the real L Residence plan (room rectangles below)
 *   - DIARY: progress photos for the stages marked `photo: null`
 */
(function () {
    'use strict';

    const SVG = 'http://www.w3.org/2000/svg';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ease = 'cubic-bezier(.16, 1, .3, 1)';
    const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
    const smooth = value => {
        const t = clamp(value);
        return t * t * (3 - 2 * t);
    };
    const isShown = element => element && element.offsetParent !== null;
    const escapeHTML = (value = '') => String(value)
        .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;').replaceAll("'", '&#039;');

    function svg(tag, attributes = {}, parent) {
        const node = document.createElementNS(SVG, tag);
        Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
        if (parent) parent.appendChild(node);
        return node;
    }

    function whileVisible(element, onChange) {
        if (!('IntersectionObserver' in window)) {
            onChange(true);
            return;
        }
        new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), { threshold: 0 }).observe(element);
    }

    function onceVisible(element, callback, threshold = 0.25) {
        if (!('IntersectionObserver' in window)) {
            callback();
            return;
        }
        const observer = new IntersectionObserver(entries => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            observer.disconnect();
            callback();
        }, { threshold });
        observer.observe(element);
    }

    // srcset for a project photo that has a 600px copy in small/
    const photoSources = (folder, name, sizes) => {
        const base = `assets/${folder}/`;
        return `src="${base}${name}.webp" srcset="${base}small/${name}.webp 600w, ${base}${name}.webp 1200w" sizes="${sizes}"`;
    };

    const DRAFT_KEY = 'prima-inquiry-draft';
    function addNoteToDraft(line, prefix) {
        try {
            const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null') || { values: {}, step: 0, reached: 0 };
            draft.values = draft.values || {};
            const lines = String(draft.values.notes?.[0] || '').split('\n').filter(item => item.trim() && !item.startsWith(prefix));
            lines.push(line);
            draft.values.notes = [lines.join('\n').slice(0, 1200)];
            localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        } catch {
            // Storage unavailable: the visitor can still write it in the form.
        }
    }

    /* A lens or spotlight that follows the pointer with a little lag, wanders
       on its own while nobody is touching it, and can open up to show all. */
    function followLens({ element, toLocal, tour, onFrame, idleDelay = 3500 }) {
        const state = { x: tour[0][0], y: tour[0][1], tx: tour[0][0], ty: tour[0][1], r: 0, tr: 0, touched: 0, stop: 0, start: performance.now(), running: false, frame: 0 };

        function aim(event) {
            const [x, y] = toLocal(event.clientX, event.clientY);
            state.tx = x;
            state.ty = y;
            state.touched = performance.now();
        }
        element.addEventListener('pointermove', aim);
        element.addEventListener('pointerdown', aim);

        function tick(now) {
            state.frame = 0;
            if (!state.running) return;
            if (now - state.touched > idleDelay) {
                // idle tour: glide between points of interest
                const leg = 2600;
                const t = ((now - state.start) % (leg * tour.length)) / leg;
                const index = Math.floor(t);
                const local = smooth(t - index);
                const [ax, ay] = tour[index % tour.length];
                const [bx, by] = tour[(index + 1) % tour.length];
                state.tx = ax + (bx - ax) * local;
                state.ty = ay + (by - ay) * local;
            }
            const follow = reducedMotion.matches ? 1 : .14;
            state.x += (state.tx - state.x) * follow;
            state.y += (state.ty - state.y) * follow;
            state.r += (state.tr - state.r) * (reducedMotion.matches ? 1 : .12);
            onFrame(state);
            state.frame = requestAnimationFrame(tick);
        }

        return {
            state,
            setRadius(radius, instant) {
                state.tr = radius;
                if (instant) state.r = radius;
            },
            run(on) {
                state.running = on;
                if (on && !state.frame) state.frame = requestAnimationFrame(tick);
            }
        };
    }

    /* =====================================================================
       Render to reality
       ===================================================================== */
    function initReality() {
        const section = document.getElementById('renderReality');
        const stage = document.getElementById('realityStage');
        const toggle = document.getElementById('realityToggle');
        if (!section || !stage) return;

        const radius = () => Math.max(110, Math.min(220, stage.clientWidth * .2));
        const lens = followLens({
            element: stage,
            toLocal: (cx, cy) => {
                const box = stage.getBoundingClientRect();
                return [(cx - box.left) / box.width, (cy - box.top) / box.height];
            },
            tour: [[.3, .55], [.55, .3], [.72, .62], [.45, .78], [.2, .3]],
            onFrame: state => {
                stage.style.setProperty('--x', `${(state.x * 100).toFixed(2)}%`);
                stage.style.setProperty('--y', `${(state.y * 100).toFixed(2)}%`);
                stage.style.setProperty('--r', `${state.r.toFixed(1)}px`);
            }
        });
        lens.setRadius(radius(), true);
        let open = false;
        toggle?.addEventListener('click', () => {
            open = !open;
            toggle.setAttribute('aria-pressed', String(open));
            toggle.querySelector('span').textContent = open ? 'Back to the drawing' : 'Show the finished room';
            stage.classList.toggle('is-open', open);
            lens.setRadius(open ? Math.hypot(stage.clientWidth, stage.clientHeight) * 1.2 : radius());
        });
        stage.addEventListener('dblclick', () => toggle?.click());
        window.addEventListener('resize', () => { if (!open) lens.setRadius(radius()); });
        whileVisible(stage, visible => lens.run(visible && isShown(section)));
    }

    /* =====================================================================
       Walk through L Residence (SAMPLE layout until the real plan arrives)
       ===================================================================== */
    const WALK_FLOORS = [
        {
            name: 'Ground floor',
            rooms: [
                { id: 'living', name: 'Living room', photo: 'detail2', note: 'Textured wall panels and a warm neutral palette.', rect: [40, 40, 290, 220] },
                { id: 'dining', name: 'Dining', photo: 'detail4', note: 'A long glass table under a crystal chandelier.', rect: [330, 40, 230, 150] },
                { id: 'kitchen', name: 'Kitchen', photo: 'detail3', note: 'Custom cabinetry and quartz surfaces.', rect: [330, 190, 230, 150] },
                { id: 'arrival', name: 'Arrival', photo: 'detail1', note: 'Warm materials and an inviting entrance.', rect: [40, 260, 290, 120] }
            ]
        },
        {
            name: 'Upper floor',
            rooms: [
                { id: 'master', name: 'Master bedroom', photo: 'detail5', note: 'A calm suite with a padded headboard.', rect: [40, 40, 290, 200] },
                { id: 'girl', name: 'Girl’s bedroom', photo: 'detail6', note: 'Feminine energy and personal touches.', rect: [330, 40, 230, 170] },
                { id: 'boy', name: 'Boy’s bedroom', photo: 'detail7', note: 'A functional room finished in limewash paint.', rect: [330, 210, 230, 170] },
                { id: 'stairs', name: 'Stair and details', photo: 'detail8', note: 'Details matter, down to the stair.', rect: [40, 240, 290, 140] }
            ]
        }
    ];

    function initWalkthrough() {
        const section = document.getElementById('walkthrough');
        const plan = document.getElementById('walkthroughPlan');
        const floorsHost = document.getElementById('walkthroughFloors');
        const photoHost = document.getElementById('walkthroughPhoto');
        const roomLabel = document.getElementById('walkthroughRoom');
        const noteLabel = document.getElementById('walkthroughNote');
        if (!section || !plan) return;

        let floorIndex = 0;
        let activeId = 'living';
        const photos = new Map();

        floorsHost.innerHTML = WALK_FLOORS.map((floor, index) => `<button type="button" data-floor="${index}" aria-pressed="${index === 0}">${floor.name}</button>`).join('');

        function showPhoto(room) {
            let img = photos.get(room.id);
            if (!img) {
                photoHost.insertAdjacentHTML('beforeend', `<img ${photoSources('l-residence', room.photo, '(max-width: 820px) 100vw, 45vw')} alt="${escapeHTML(room.name)} at L Residence" loading="lazy" decoding="async">`);
                img = photoHost.lastElementChild;
                photos.set(room.id, img);
            }
            photos.forEach((item, id) => item.classList.toggle('is-active', id === room.id));
            roomLabel.textContent = room.name;
            noteLabel.textContent = room.note;
        }

        function drawFloor(animate) {
            const floor = WALK_FLOORS[floorIndex];
            plan.innerHTML = '';
            const outline = svg('g', { class: 'plan-shell' }, plan);
            svg('rect', { x: 40, y: 40, width: 520, height: 340, pathLength: 1 }, outline);
            const rooms = svg('g', { class: 'plan-rooms' }, plan);
            floor.rooms.forEach(room => {
                const [x, y, w, h] = room.rect;
                const group = svg('g', { class: 'plan-room', tabindex: 0, role: 'button', 'aria-label': room.name, 'aria-pressed': String(room.id === activeId), 'data-room': room.id }, rooms);
                svg('rect', { x: x + 6, y: y + 6, width: w - 12, height: h - 12, rx: 3, pathLength: 1 }, group);
                const text = svg('text', { x: x + 18, y: y + 34 }, group);
                text.textContent = room.name;
            });
            const marker = svg('g', { class: 'plan-marker' }, plan);
            const markerBody = svg('g', { class: 'plan-marker-body' }, marker);
            svg('rect', { x: -9, y: -9, width: 18, height: 18, transform: 'rotate(45)' }, markerBody);
            const tag = svg('text', { x: 18, y: 6 }, marker);
            tag.textContent = 'You are here';
            plan.marker = marker;
            if (!floor.rooms.some(room => room.id === activeId)) activeId = floor.rooms[0].id;
            select(activeId, true);
            if (animate && !reducedMotion.matches) {
                plan.querySelectorAll('rect[pathLength]').forEach((rect, index) => {
                    rect.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: index * 90, easing: ease, fill: 'backwards' });
                });
            }
        }

        function select(id, instant) {
            const floor = WALK_FLOORS[floorIndex];
            const room = floor.rooms.find(item => item.id === id);
            if (!room) return;
            activeId = id;
            plan.querySelectorAll('.plan-room').forEach(group => {
                const on = group.dataset.room === id;
                group.classList.toggle('is-active', on);
                group.setAttribute('aria-pressed', String(on));
            });
            const [x, y, w, h] = room.rect;
            const marker = plan.marker;
            marker.style.transition = instant ? 'none' : '';
            marker.style.transform = `translate(${x + 34}px, ${y + h - 34}px)`;
            showPhoto(room);
        }

        plan.addEventListener('click', event => {
            const group = event.target.closest('.plan-room');
            if (group) select(group.dataset.room);
        });
        plan.addEventListener('keydown', event => {
            const group = event.target.closest('.plan-room');
            if (group && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                select(group.dataset.room);
            }
        });
        floorsHost.addEventListener('click', event => {
            const button = event.target.closest('[data-floor]');
            if (!button) return;
            floorIndex = Number(button.dataset.floor);
            floorsHost.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
            activeId = WALK_FLOORS[floorIndex].rooms[0].id;
            drawFloor(true);
        });

        drawFloor(false);
        onceVisible(plan, () => drawFloor(true), .3);
    }

    /* =====================================================================
       Find your style
       ===================================================================== */
    const STYLES = {
        bold: { name: 'Bold and characterful', text: 'Warm colour, expressive objects and sculptural lines, with a point of view in every room.', projects: ['bgc-tower'] },
        refined: { name: 'Warm and refined', text: 'Quiet luxury: warm lighting, natural stone and soft, earthy textures.', projects: ['l-residence'] },
        fresh: { name: 'Fresh and easygoing', text: 'Bright colour and clean lines that make a compact home easy to live in.', projects: ['sotto-condo'] },
        airy: { name: 'Light and airy', text: 'Glass, greenery and daylight, with rooms that open onto the garden.', projects: ['acosta-sunroom'] }
    };
    const ROUNDS = [
        [{ folder: 'bgc-tower', photo: 'cover', style: 'bold' }, { folder: 'l-residence', photo: 'detail5', style: 'refined' }],
        [{ folder: 'sotto-condo', photo: 'detail2', style: 'fresh' }, { folder: 'acosta-sunroom', photo: 'detail2', style: 'airy' }],
        [{ folder: 'l-residence', photo: 'cover', style: 'refined' }, { folder: 'bgc-tower', photo: 'detail4', style: 'bold' }],
        [{ folder: 'acosta-sunroom', photo: 'cover', style: 'airy' }, { folder: 'l-residence', photo: 'detail3', style: 'refined' }],
        [{ folder: 'bgc-tower', photo: 'detail3', style: 'bold' }, { folder: 'sotto-condo', photo: 'cover', style: 'fresh' }]
    ];

    function initStyleMatch() {
        const section = document.getElementById('styleMatch');
        const pair = document.getElementById('styleMatchPair');
        const progress = document.getElementById('styleMatchProgress');
        const roundLabel = document.getElementById('styleMatchRound');
        const game = document.getElementById('styleMatchGame');
        const result = document.getElementById('styleMatchResult');
        if (!section || !pair) return;

        let round = 0;
        let picks = [];
        let busy = false;
        progress.innerHTML = ROUNDS.map(() => '<li></li>').join('');

        function card(option, side) {
            return `
                <button type="button" class="style-card" data-side="${side}" aria-label="I prefer this room">
                    <img ${photoSources(option.folder, option.photo, '(max-width: 820px) 50vw, 34vw')} alt="" loading="lazy" decoding="async">
                    <span class="style-card-pick" aria-hidden="true">This one</span>
                </button>`;
        }

        // Fetch a round's photos ahead of time, so the next pair is ready
        // by the time the visitor has chosen
        const preloaded = new Set();
        function preload(index) {
            (ROUNDS[index] || []).forEach(option => {
                const key = `${option.folder}/${option.photo}`;
                if (preloaded.has(key)) return;
                preloaded.add(key);
                const img = new Image();
                img.sizes = window.innerWidth <= 820 ? '50vw' : '34vw';
                img.srcset = `assets/${option.folder}/small/${option.photo}.webp 600w, assets/${option.folder}/${option.photo}.webp 1200w`;
            });
        }

        function showRound(animate) {
            preload(round + 1);
            roundLabel.textContent = `${round + 1} of ${ROUNDS.length}: which room would you rather come home to?`;
            pair.innerHTML = card(ROUNDS[round][0], 0) + card(ROUNDS[round][1], 1);
            [...progress.children].forEach((item, index) => item.classList.toggle('is-done', index < round));
            if (animate && !reducedMotion.matches) {
                [...pair.children].forEach((item, index) => item.animate([
                    { opacity: 0, transform: `translateY(40px) rotate(${index ? 3 : -3}deg)` },
                    { opacity: 1, transform: 'none' }
                ], { duration: 620, delay: index * 80, easing: ease, fill: 'backwards' }));
            }
        }

        function finish() {
            const scores = {};
            picks.forEach((pick, index) => { scores[pick.style] = (scores[pick.style] || 0) + 1 + index * .01; });
            const key = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
            const style = STYLES[key];
            [...progress.children].forEach(item => item.classList.add('is-done'));
            document.getElementById('styleMatchName').textContent = style.name;
            document.getElementById('styleMatchText').textContent = style.text;
            const projects = (window.PRIMA_PROJECTS || []).filter(project => style.projects.includes(project.id));
            document.getElementById('styleMatchProjects').innerHTML = projects.map(project => `
                <button type="button" class="style-project project-open" data-project-id="${escapeHTML(project.id)}">
                    <span>Closest project</span><strong>${escapeHTML(project.title)}</strong><small>${escapeHTML(project.location)}</small>
                </button>`).join('');
            const collage = document.getElementById('styleMatchCollage');
            collage.innerHTML = picks.map((pick, index) => `<img ${photoSources(pick.folder, pick.photo, '220px')} alt="" style="--i:${index}" decoding="async">`).join('');
            game.hidden = true;
            result.hidden = false;
            result.dataset.style = key;
            if (!reducedMotion.matches) {
                [...collage.children].forEach((img, index) => img.animate([
                    { opacity: 0, transform: 'translate(0, 60px) rotate(0deg) scale(.8)' },
                    { opacity: 1, transform: getComputedStyle(img).transform }
                ], { duration: 800, delay: index * 90, easing: ease, fill: 'backwards' }));
                result.querySelector('.style-match-verdict').animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }],
                    { duration: 700, delay: 400, easing: ease, fill: 'backwards' });
            }
        }

        pair.addEventListener('click', event => {
            const chosen = event.target.closest('.style-card');
            if (!chosen || busy) return;
            busy = true;
            const option = ROUNDS[round][Number(chosen.dataset.side)];
            picks.push(option);
            const other = [...pair.children].find(item => item !== chosen);
            chosen.classList.add('is-chosen');
            other.classList.add('is-passed');
            const next = () => {
                round += 1;
                busy = false;
                if (round >= ROUNDS.length) finish();
                else showRound(true);
            };
            if (reducedMotion.matches) {
                next();
                return;
            }
            other.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(60px) rotate(${chosen.dataset.side === '0' ? 6 : -6}deg) scale(.92)` }],
                { duration: 520, easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' });
            chosen.animate([{ transform: 'none' }, { transform: 'scale(1.04)', offset: .45 }, { transform: 'scale(1)' }], { duration: 600, easing: ease });
            setTimeout(next, 680);
        });

        document.getElementById('styleMatchAgain')?.addEventListener('click', () => {
            round = 0;
            picks = [];
            result.hidden = true;
            game.hidden = false;
            showRound(true);
        });

        document.getElementById('styleMatchSend')?.addEventListener('click', () => {
            const key = result.dataset.style;
            if (key) addNoteToDraft(`Style quiz on the website: ${STYLES[key].name}`, 'Style quiz on the website:');
        });

        showRound(false);
        if ('IntersectionObserver' in window) {
            const soon = new IntersectionObserver(entries => {
                if (!entries.some(entry => entry.isIntersecting)) return;
                soon.disconnect();
                pair.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
                ROUNDS.forEach((_, index) => preload(index));
            }, { rootMargin: '900px 0px' });
            soon.observe(section);
        }
    }

    /* =====================================================================
       Behind the walls (an illustration, labelled on the page)
       ===================================================================== */
    function initBehindWalls() {
        const section = document.getElementById('behindWalls');
        const stage = document.getElementById('wallsSvg');
        const toggle = document.getElementById('wallsToggle');
        if (!section || !stage) return;

        const defs = svg('defs', {}, stage);
        const fade = svg('radialGradient', { id: 'wallsLensFade' }, defs);
        svg('stop', { offset: '86%', 'stop-color': '#fff' }, fade);
        svg('stop', { offset: '100%', 'stop-color': '#000' }, fade);
        const mask = svg('mask', { id: 'wallsLens', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1200, height: 1500 }, defs);
        svg('rect', { x: 0, y: 0, width: 1200, height: 1500, fill: '#000' }, mask);
        const lensCircle = svg('circle', { cx: 600, cy: 500, r: 170, fill: 'url(#wallsLensFade)' }, mask);

        const photo = svg('image', { x: 0, y: 0, width: 1200, height: 1500, preserveAspectRatio: 'xMidYMid slice' }, stage);
        // Load the photo only when the section is about to be seen (hidden sections never fetch it)
        const frame = stage.parentElement;
        const loadPhoto = () => {
            frame.classList.add('is-loading');
            photo.addEventListener('load', () => frame.classList.remove('is-loading'), { once: true });
            photo.addEventListener('error', () => frame.classList.remove('is-loading'), { once: true });
            photo.setAttribute('href', window.innerWidth <= 820 ? 'assets/l-residence/small/detail2.webp' : 'assets/l-residence/detail2.webp');
        };
        if ('IntersectionObserver' in window) {
            const nearby = new IntersectionObserver(entries => {
                if (!entries.some(entry => entry.isIntersecting)) return;
                nearby.disconnect();
                loadPhoto();
            }, { rootMargin: '800px 0px' });
            nearby.observe(stage);
        } else {
            loadPhoto();
        }

        const xray = svg('g', { mask: 'url(#wallsLens)' }, stage);
        svg('rect', { class: 'walls-tint', x: 0, y: 0, width: 1200, height: 1500 }, xray);
        const drawing = svg('g', { class: 'walls-drawing' }, xray);

        const line = (d, kind) => svg('path', { d, class: kind, pathLength: 1 }, drawing);
        const box = (x, y, w, h, kind) => svg('rect', { x, y, width: w, height: h, class: `${kind} is-box`, pathLength: 1 }, drawing);
        const label = (x, y, text, kind) => {
            const node = svg('text', { x, y, class: `walls-label ${kind}` }, drawing);
            node.textContent = text;
        };

        // Ceiling framing: joists and runners across the ceiling
        let joists = '';
        for (let x = 30; x < 1200; x += 75) joists += `M${x} 70V215`;
        line(`${joists}M0 110H1200M0 170H1200`, 'is-framing');
        // Wall studs behind the panelled wall
        let studs = 'M670 395H1200M670 1060H1200';
        for (let x = 700; x < 1200; x += 80) studs += `M${x} 395V1060`;
        line(studs, 'is-framing');
        label(60, 100, 'Ceiling framing', 'is-framing');
        label(700, 1045, 'Wall studs', 'is-framing');

        // Power: a ceiling junction feeding the switches and outlets
        box(886, 108, 28, 28, 'is-power');
        line('M914 122H1104V582', 'is-power');
        box(1066, 582, 34, 46, 'is-power');
        box(1108, 582, 34, 46, 'is-power');
        line('M1104 628V870H1030', 'is-power');
        box(996, 856, 34, 26, 'is-power');
        line('M1104 700H850V745', 'is-power');
        box(830, 745, 40, 28, 'is-power');
        label(1010, 560, 'Switches', 'is-power');
        label(938, 905, 'Outlets', 'is-power');

        // Lighting circuit: track rail, downlights and the cove line
        line('M886 122L683 142', 'is-light');
        line('M367 283L683 142', 'is-light is-strong');
        line('M900 136L1175 292M900 136L667 425', 'is-light');
        [[667, 425], [1175, 292]].forEach(([x, y]) => svg('circle', { cx: x, cy: y, r: 16, class: 'is-light is-box', pathLength: 1 }, drawing));
        line('M0 226L560 300M560 300L1200 236', 'is-light is-dashed');
        label(380, 240, 'Lighting circuit', 'is-light');

        // TV and data: a line inside the wall down to the media console
        line('M820 700V868H690', 'is-data');
        box(800, 640, 40, 40, 'is-data');
        label(560, 850, 'TV and data', 'is-data');

        const ring = svg('circle', { class: 'walls-ring', cx: 600, cy: 500, r: 170 }, stage);

        const baseRadius = () => (window.innerWidth <= 820 ? 260 : 180);
        const lens = followLens({
            element: stage,
            toLocal: (cx, cy) => {
                const point = stage.createSVGPoint();
                point.x = cx;
                point.y = cy;
                const local = point.matrixTransform(stage.getScreenCTM().inverse());
                return [local.x, local.y];
            },
            tour: [[480, 200], [920, 180], [1100, 600], [840, 780], [900, 980], [200, 150]],
            onFrame: state => {
                lensCircle.setAttribute('cx', state.x.toFixed(1));
                lensCircle.setAttribute('cy', state.y.toFixed(1));
                lensCircle.setAttribute('r', state.r.toFixed(1));
                ring.setAttribute('cx', state.x.toFixed(1));
                ring.setAttribute('cy', state.y.toFixed(1));
                ring.setAttribute('r', (state.r * .93).toFixed(1));
            }
        });
        lens.setRadius(baseRadius(), true);

        let open = false;
        toggle?.addEventListener('click', () => {
            open = !open;
            toggle.setAttribute('aria-pressed', String(open));
            toggle.querySelector('span').textContent = open ? 'Back to the lens' : 'See the whole drawing';
            section.classList.toggle('is-open', open);
            lens.setRadius(open ? 1500 : baseRadius());
        });
        window.addEventListener('resize', () => { if (!open) lens.setRadius(baseRadius()); });

        onceVisible(stage, () => {
            section.classList.add('is-drawn');
            if (reducedMotion.matches) return;
            [...drawing.querySelectorAll('[pathLength]')].forEach((item, index) => {
                item.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1400, delay: 150 + index * 70, easing: ease, fill: 'backwards' });
            });
        }, .3);
        whileVisible(stage, visible => lens.run(visible && isShown(section)));
    }

    /* =====================================================================
       Build diary (SAMPLE: real before and after, placeholders between)
       ===================================================================== */
    const DIARY = [
        { stage: 'Bare shell', note: 'Scaffolding up, ceiling open, floors protected.', photo: 'assets/l-residence/before.webp', small: 'assets/l-residence/small/before.webp' },
        { stage: 'Ceiling and wiring', note: 'Framing, lighting points and power runs go in.', photo: null },
        { stage: 'Walls and floors', note: 'Wall panels, paint and flooring.', photo: null },
        { stage: 'Built-ins and lighting', note: 'Cabinetry, fixtures and the lighting comes alive.', photo: null },
        { stage: 'Styled and handed over', note: 'Olive sectional, travertine table, warm light.', photo: 'assets/sections/render-photo.webp' }
    ];
    const CAMERA = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/></svg>';

    function initDiary() {
        const section = document.getElementById('buildDiary');
        const photosHost = document.getElementById('diaryPhotos');
        const stagesHost = document.getElementById('diaryStages');
        const counter = document.getElementById('diaryCounter');
        const meter = document.getElementById('diaryMeter');
        if (!section || !photosHost) return;

        photosHost.innerHTML = DIARY.map((item, index) => item.photo
            ? `<figure class="diary-shot" data-index="${index}"><img src="${item.photo}"${item.small ? ` srcset="${item.small} 600w, ${item.photo} 1200w" sizes="(max-width: 820px) 100vw, 55vw"` : ''} alt="L Residence: ${escapeHTML(item.stage.toLowerCase())}" loading="lazy" decoding="async"></figure>`
            : `<figure class="diary-shot is-placeholder" data-index="${index}"><div>${CAMERA}<strong>${escapeHTML(item.stage)}</strong><span>Progress photo coming</span></div></figure>`).join('');
        stagesHost.innerHTML = DIARY.map((item, index) => `<li data-index="${index}"><strong>${escapeHTML(item.stage)}</strong><span>${escapeHTML(item.note)}</span></li>`).join('');
        const shots = [...photosHost.children];
        const stages = [...stagesHost.children];
        let shown = -1;

        function render() {
            if (!isShown(section)) return;
            const bounds = section.getBoundingClientRect();
            const progress = reducedMotion.matches ? 1 : clamp(-bounds.top / Math.max(1, section.offsetHeight - window.innerHeight));
            const position = progress * (DIARY.length - 1);
            shots.forEach((shot, index) => {
                const distance = position - index;
                const opacity = clamp(1 - Math.abs(distance) * 1.6);
                shot.style.opacity = String(index === 0 && distance < 0 ? 1 : opacity);
                const zoom = 1.08 - clamp(distance + .5) * .08;
                shot.style.transform = `scale(${zoom.toFixed(4)})`;
            });
            const active = Math.round(position);
            if (active !== shown) {
                shown = active;
                stages.forEach((stage, index) => {
                    stage.classList.toggle('is-active', index === active);
                    stage.classList.toggle('is-past', index < active);
                });
                counter.textContent = `Stage ${active + 1} of ${DIARY.length}: ${DIARY[active].stage}`;
            }
            meter.style.transform = `scaleX(${progress.toFixed(4)})`;
        }

        let frame = 0;
        window.addEventListener('scroll', () => {
            if (!frame) frame = requestAnimationFrame(() => { frame = 0; render(); });
        }, { passive: true });
        window.addEventListener('resize', render);
        render();
    }

    initReality();
    initWalkthrough();
    initStyleMatch();
    initBehindWalls();
    initDiary();
}());
