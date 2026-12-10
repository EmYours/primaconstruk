/**
 * New homepage sections (built for review, switched in assets/site-sections.js):
 * one team, finishes library, where we build, budget planner, move-in planner.
 *
 * Each section is independent: if its markup is missing or hidden, its code
 * returns early. Sections that hand answers to the inquiry form write into the
 * form's own saved draft (localStorage "prima-inquiry-draft"), which
 * /start-a-project/ restores on load.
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

    function svg(tag, attributes = {}, parent) {
        const node = document.createElementNS(SVG, tag);
        Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
        if (parent) parent.appendChild(node);
        return node;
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

    function scrollProgress(section) {
        const bounds = section.getBoundingClientRect();
        return clamp(-bounds.top / Math.max(1, section.offsetHeight - window.innerHeight));
    }

    const peso = value => `₱${value >= 1e6 ? `${(value / 1e6).toFixed(value >= 1e7 ? 0 : 1)}M` : `${Math.round(value / 1e3)}K`}`;

    /* ----- Hand answers to the inquiry form ----- */
    const DRAFT_KEY = 'prima-inquiry-draft';

    function mergeIntoDraft(values, noteLine, notePrefix) {
        try {
            const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null') || { values: {}, step: 0, reached: 0 };
            draft.values = draft.values || {};
            Object.entries(values).forEach(([key, value]) => {
                draft.values[key] = (Array.isArray(value) ? value : [value]).map(String);
            });
            if (noteLine) {
                const lines = String(draft.values.notes?.[0] || '').split('\n').filter(line => line.trim() && !line.startsWith(notePrefix));
                lines.push(noteLine);
                draft.values.notes = [lines.join('\n').slice(0, 1200)];
            }
            localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        } catch {
            // Storage unavailable: the visitor can still fill the form by hand.
        }
    }

    /* =====================================================================
       1. One team, one line
       ===================================================================== */
    function initOneTeam() {
        const section = document.getElementById('oneTeam');
        const stage = document.getElementById('oneTeamSvg');
        const count = document.getElementById('oneTeamCount');
        const countLabel = document.getElementById('oneTeamCountLabel');
        if (!section || !stage) return;

        const MARK = ['M0 189 343 0l175 109-329 191v489L0 679Z', 'M248 394 526 241l197 124-277 154v270L248 679Z', 'M585 635l124-72 117 72-117 73Z'];
        const roles = ['Architect', 'Engineer', 'Contractor', 'Interior designer', 'Stylist'];
        const stages = ['Design', 'Engineering', 'Build', 'Fit-out', 'Styling'];
        let parts = null;
        let layoutWide = null;

        function label(parent, x, y, text, size, className) {
            // position on an outer group; the inner one is free to animate
            const outer = svg('g', { transform: `translate(${x} ${y})` }, parent);
            const group = svg('g', { class: `team-node ${className || ''}` }, outer);
            const box = svg('rect', { rx: 4, ry: 4 }, group);
            const caption = svg('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': size }, group);
            caption.textContent = text;
            const width = Math.max(caption.getComputedTextLength(), text.length * size * .62) + size * 1.6;
            const height = size * 2.3;
            box.setAttribute('x', -width / 2);
            box.setAttribute('y', -height / 2);
            box.setAttribute('width', width);
            box.setAttribute('height', height);
            return { group, x, y, width, height };
        }

        function edgePoint(node, towardX, towardY) {
            // where a line from the node's centre toward a point leaves its box
            const dx = towardX - node.x;
            const dy = towardY - node.y;
            const scale = 1 / Math.max(Math.abs(dx) / (node.width / 2), Math.abs(dy) / (node.height / 2), 1e-6);
            return [node.x + dx * Math.min(1, scale), node.y + dy * Math.min(1, scale)];
        }

        function build() {
            const wide = window.innerWidth > 820;
            if (wide === layoutWide && parts) return;
            layoutWide = wide;
            stage.querySelectorAll(':scope > g').forEach(node => node.remove());

            const view = wide ? { w: 1000, h: 560 } : { w: 400, h: 720 };
            stage.setAttribute('viewBox', `0 0 ${view.w} ${view.h}`);
            const size = wide ? 15 : 13;
            const left = wide ? { cx: 245, cy: 300, r: 200 } : { cx: 200, cy: 205, r: 140 };
            const right = wide
                ? { youX: 560, y: 300, markX: 690, spineX: 800, top: 120, bottom: 480, labelX: 822 }
                : { youX: 56, y: 545, markX: 160, spineX: 246, top: 425, bottom: 665, labelX: 262 };

            const root = svg('g', {}, stage);
            const headings = svg('g', { class: 'team-headings' }, root);
            const sepTitle = svg('text', { x: left.cx, y: wide ? 42 : 30, 'text-anchor': 'middle', 'font-size': size }, headings);
            sepTitle.textContent = 'Hiring separately';
            const primaTitle = svg('text', { x: wide ? 735 : 200, y: wide ? 42 : 385, 'text-anchor': 'middle', 'font-size': size }, headings);
            primaTitle.textContent = 'With Prima';
            if (wide) svg('line', { class: 'team-divider', x1: 500, y1: 80, x2: 500, y2: 520 }, root);
            else svg('line', { class: 'team-divider', x1: 30, y1: 355, x2: 370, y2: 355 }, root);

            // Left: you and five separate hires, every pair needing to talk
            const tangle = svg('g', { class: 'team-tangle' }, root);
            const leftNodes = svg('g', { class: 'team-left-nodes' }, root);
            const nodes = [label(leftNodes, left.cx, left.cy, 'You', size, 'is-you')];
            roles.forEach((role, index) => {
                const angle = (-90 + index * 72) * Math.PI / 180;
                const squash = wide ? 1 : .92;
                nodes.push(label(leftNodes, left.cx + Math.cos(angle) * left.r, left.cy + Math.sin(angle) * left.r * squash, role, size));
            });
            const lines = [];
            let seed = 7;
            const random = () => {
                seed = (seed * 9301 + 49297) % 233280;
                return seed / 233280;
            };
            for (let a = 0; a < nodes.length; a++) {
                for (let b = a + 1; b < nodes.length; b++) {
                    const from = nodes[a];
                    const to = nodes[b];
                    const [x1, y1] = edgePoint(from, to.x, to.y);
                    const [x2, y2] = edgePoint(to, from.x, from.y);
                    const mx = (x1 + x2) / 2;
                    const my = (y1 + y2) / 2;
                    const length = Math.hypot(x2 - x1, y2 - y1);
                    const bend = (random() - .5) * length * .9;
                    const nx = -(y2 - y1) / length;
                    const ny = (x2 - x1) / length;
                    const path = svg('path', { d: `M${x1} ${y1}Q${mx + nx * bend} ${my + ny * bend} ${x2} ${y2}`, pathLength: 1 }, tangle);
                    lines.push(path);
                }
            }
            lines.sort(() => random() - .5);

            // Right: one line from you to Prima; Prima carries every stage
            const flow = svg('g', { class: 'team-flow' }, root);
            const you = label(flow, right.youX, right.y, 'You', size, 'is-you team-right-you');
            const markSize = wide ? 78 : 64;
            const link = svg('path', { class: 'team-link', d: `M${right.youX + you.width / 2} ${right.y}H${right.markX - markSize * .55}`, pathLength: 1 }, flow);
            const spineTop = svg('path', { class: 'team-spine', d: `M${right.markX + markSize * .55} ${right.y}H${right.spineX}V${right.top}`, pathLength: 1 }, flow);
            const spineBottom = svg('path', { class: 'team-spine', d: `M${right.markX + markSize * .55} ${right.y}H${right.spineX}V${right.bottom}`, pathLength: 1 }, flow);
            const stops = stages.map((name, index) => {
                const y = right.top + (right.bottom - right.top) * index / (stages.length - 1);
                const group = svg('g', { class: 'team-stop' }, flow);
                svg('line', { x1: right.spineX - 7, y1: y, x2: right.spineX + 7, y2: y }, group);
                const text = svg('text', { x: right.labelX, y, 'dominant-baseline': 'central', 'font-size': size }, group);
                text.textContent = name;
                return group;
            });
            const scale = markSize / 826;
            const mark = svg('g', { class: 'team-mark', transform: `translate(${right.markX - markSize / 2} ${right.y - (789 * scale) / 2}) scale(${scale})` }, flow);
            const offsets = [[-900, -640, -24], [700, -900, 18], [900, 760, 40]];
            const pieces = MARK.map((d, index) => {
                const piece = svg('path', { d }, mark);
                piece.dataset.offset = offsets[index].join(',');
                return piece;
            });

            parts = { lines, nodes: nodes.map(node => node.group), you: you.group, link, spineTop, spineBottom, stops, pieces, tangle };
        }

        function render(progress) {
            if (!parts) return;
            const p = reducedMotion.matches ? 1 : progress;
            const nodesIn = smooth(p / .08);
            parts.nodes.forEach((node, index) => {
                const t = smooth((p - index * .008) / .08);
                node.style.opacity = String(t);
                node.style.transform = `translateY(${(1 - t) * 10}px)`;
            });

            const drawPhase = clamp((p - .08) / .4);
            const drawn = drawPhase * parts.lines.length;
            parts.lines.forEach((line, index) => {
                line.style.strokeDashoffset = String(1 - clamp(drawn - index));
            });
            const dim = smooth((p - .5) / .12);
            parts.tangle.style.opacity = String(1 - dim * .78);
            parts.nodes.forEach(node => { node.style.filter = dim > 0 ? `saturate(${1 - dim})` : ''; });
            parts.nodes.forEach(node => { node.style.opacity = String(nodesIn * (1 - dim * .55)); });

            const youIn = smooth((p - .52) / .08);
            parts.you.style.opacity = String(youIn);
            parts.link.style.strokeDashoffset = String(1 - smooth((p - .56) / .1));
            parts.pieces.forEach((piece, index) => {
                const t = smooth((p - .62 - index * .035) / .12);
                const [x, y, r] = piece.dataset.offset.split(',').map(Number);
                piece.style.opacity = String(t);
                piece.style.transform = `translate(${(1 - t) * x}px, ${(1 - t) * y}px) rotate(${(1 - t) * r}deg)`;
            });
            const spine = smooth((p - .76) / .12);
            parts.spineTop.style.strokeDashoffset = String(1 - spine);
            parts.spineBottom.style.strokeDashoffset = String(1 - spine);
            parts.stops.forEach((stop, index) => {
                const t = smooth((p - .8 - index * .025) / .08);
                stop.style.opacity = String(t);
                stop.style.transform = `translateX(${(1 - t) * -8}px)`;
            });

            if (p < .6) {
                const lit = Math.round(drawPhase * parts.lines.length);
                count.textContent = String(lit);
                countLabel.textContent = lit === 1 ? 'conversation to keep in sync' : 'conversations to keep in sync';
                section.classList.remove('is-prima');
            } else {
                count.textContent = '1';
                countLabel.textContent = 'conversation, with one team behind it';
                section.classList.add('is-prima');
            }
        }

        let frame = 0;
        const update = () => {
            frame = 0;
            if (!isShown(section)) return;
            build();
            render(scrollProgress(section));
        };
        const request = () => { if (!frame) frame = requestAnimationFrame(update); };
        window.addEventListener('scroll', request, { passive: true });
        window.addEventListener('resize', () => { layoutWide = null; request(); });
        if (document.fonts?.ready) document.fonts.ready.then(() => { layoutWide = null; request(); });
        update();
    }

    /* =====================================================================
       2. Finishes library
       ===================================================================== */
    const FINISHES = [
        { id: 'stone-arch', name: 'Illuminated arch feature', project: 'BGC Residence', family: 'surfaces' },
        { id: 'olive-velvet', name: 'Olive modular sectional', project: 'L Residence', family: 'fabrics' },
        { id: 'terracotta-herringbone', name: 'Terracotta herringbone tile', project: 'Sotto Condo', family: 'walls' },
        { id: 'navy-cabinetry', name: 'Custom navy cabinetry', project: 'L Residence', family: 'cabinetry' },
        { id: 'peacock-wallcovering', name: 'Peacock-pattern wallcovering', project: 'BGC Residence', family: 'walls' },
        { id: 'marble-brass', name: 'Travertine coffee table', project: 'L Residence', family: 'surfaces' },
        { id: 'orange-boucle', name: 'Rust-toned seating', project: 'BGC Residence', family: 'fabrics' },
        { id: 'rattan-cane', name: 'Rattan cane drawers', project: 'L Residence', family: 'cabinetry' },
        { id: 'wave-panels', name: 'Textured wall panels', project: 'L Residence', family: 'walls' },
        { id: 'bronze-drapery', name: 'Cocoa drapery', project: 'BGC Residence', family: 'fabrics' },
        { id: 'quartz-backsplash', name: 'Quartz surfaces', project: 'L Residence', family: 'surfaces' },
        { id: 'grey-shaker', name: 'Charcoal shaker cabinets', project: 'Sotto Condo', family: 'cabinetry' }
    ];
    const FAMILIES = [['all', 'All'], ['surfaces', 'Stone & surfaces'], ['fabrics', 'Fabrics'], ['walls', 'Walls & tile'], ['cabinetry', 'Cabinetry']];
    const PIN_KEY = 'prima-finishes';
    const MAX_PINS = 3;
    const CHECK = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
    const CLOSE = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>';

    function initFinishes() {
        const section = document.getElementById('finishes');
        const wall = document.getElementById('finishesWall');
        const slotsHost = document.getElementById('finishesSlots');
        const filtersHost = document.getElementById('finishesFilters');
        const hint = document.getElementById('finishesHint');
        const countLabel = document.getElementById('finishesCount');
        const send = document.getElementById('finishesSend');
        if (!section || !wall || !slotsHost) return;

        const byId = Object.fromEntries(FINISHES.map(finish => [finish.id, finish]));
        let pins = [];
        try {
            pins = JSON.parse(localStorage.getItem(PIN_KEY) || '[]').filter(id => byId[id]).slice(0, MAX_PINS);
        } catch {
            pins = [];
        }

        const image = id => `assets/finishes/${id}.webp`;
        const tilts = [-1.6, 1.1, -.6, 1.8, -1.2, .7, -1.9, 1.3, -.4, 1.6, -1, .5];

        wall.innerHTML = FINISHES.map((finish, index) => `
            <li class="finish-chip" data-family="${finish.family}" style="--tilt:${tilts[index % tilts.length]}deg">
                <button type="button" data-finish="${finish.id}" aria-pressed="false" aria-label="Pin ${finish.name} from ${finish.project}">
                    <span class="finish-swatch"><img src="${image(finish.id)}" alt="" loading="lazy" decoding="async" width="480" height="480"></span>
                    <span class="finish-label"><strong>${finish.name}</strong><small>${finish.project}</small></span>
                    <span class="finish-pinned" aria-hidden="true">${CHECK}<span>On your board</span></span>
                </button>
            </li>`).join('');
        filtersHost.innerHTML = FAMILIES.map(([key, name], index) => `<button type="button" data-family="${key}" aria-pressed="${index === 0}">${name}</button>`).join('');
        slotsHost.innerHTML = Array.from({ length: MAX_PINS }, (_, index) => `
            <li class="finish-slot" data-slot="${index}">
                <span class="finish-slot-empty">Finish ${index + 1}</span>
            </li>`).join('');

        const chips = [...wall.querySelectorAll('.finish-chip')];
        const slots = [...slotsHost.querySelectorAll('.finish-slot')];

        function savePins() {
            try {
                localStorage.setItem(PIN_KEY, JSON.stringify(pins));
            } catch {
                // Pins only last for this visit.
            }
        }

        function renderBoard(changedId) {
            slots.forEach((slot, index) => {
                const id = pins[index];
                const filled = Boolean(id);
                slot.classList.toggle('is-filled', filled);
                if (!filled) {
                    slot.innerHTML = `<span class="finish-slot-empty">Finish ${index + 1}</span>`;
                    return;
                }
                if (slot.dataset.id === id && changedId !== id) return;
                const finish = byId[id];
                slot.innerHTML = `
                    <img src="${image(id)}" alt="">
                    <span class="finish-slot-name">${finish.name}</span>
                    <button type="button" class="finish-slot-remove" data-remove="${id}" aria-label="Remove ${finish.name} from your board">${CLOSE}</button>`;
            });
            slots.forEach((slot, index) => { slot.dataset.id = pins[index] || ''; });
            chips.forEach(chip => {
                const button = chip.querySelector('button');
                const pinned = pins.includes(button.dataset.finish);
                chip.classList.toggle('is-pinned', pinned);
                button.setAttribute('aria-pressed', String(pinned));
            });
            countLabel.textContent = `${pins.length} of ${MAX_PINS}`;
            const ready = pins.length > 0;
            send.setAttribute('aria-disabled', String(!ready));
            send.classList.toggle('is-ready', ready);
            if (!hint.dataset.locked) {
                hint.textContent = pins.length === 0
                    ? 'Tap a finish to pin it here.'
                    : pins.length < MAX_PINS
                        ? `${MAX_PINS - pins.length} more to go, or send these now.`
                        : 'Board full. Send it with your inquiry, or remove one to swap.';
            }
        }

        function flyTo(button, slot) {
            if (reducedMotion.matches || !slot) return Promise.resolve();
            const source = button.querySelector('.finish-swatch');
            const from = source.getBoundingClientRect();
            const to = slot.getBoundingClientRect();
            if (!to.width || !from.width) return Promise.resolve();
            const ghost = document.createElement('img');
            ghost.src = source.querySelector('img').currentSrc || source.querySelector('img').src;
            ghost.className = 'finish-ghost';
            Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
            document.body.appendChild(ghost);
            const dx = to.left - from.left;
            const dy = to.top - from.top;
            const sx = to.width / from.width;
            const sy = to.height / from.height;
            const lift = Math.min(-60, dy * .2);
            const animation = ghost.animate([
                { transform: 'translate(0, 0) scale(1) rotate(0deg)', borderRadius: '2px' },
                { transform: `translate(${dx * .5}px, ${dy * .5 + lift}px) scale(${(1 + sx) / 2}, ${(1 + sy) / 2}) rotate(-5deg)`, offset: .55 },
                { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy}) rotate(0deg)`, borderRadius: '4px' }
            ], { duration: 680, easing: ease });
            return animation.finished.catch(() => {}).then(() => ghost.remove());
        }

        function rejectFull() {
            hint.dataset.locked = 'true';
            hint.textContent = 'Your board holds three. Remove one to add another.';
            if (!reducedMotion.matches) {
                slotsHost.animate([
                    { transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' },
                    { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }
                ], { duration: 420, easing: 'ease-out' });
            }
            clearTimeout(rejectFull.timer);
            rejectFull.timer = setTimeout(() => {
                delete hint.dataset.locked;
                renderBoard();
            }, 2600);
        }

        async function toggle(id, button) {
            const index = pins.indexOf(id);
            if (index >= 0) {
                pins.splice(index, 1);
                savePins();
                renderBoard();
                return;
            }
            if (pins.length >= MAX_PINS) {
                rejectFull();
                return;
            }
            pins.push(id);
            savePins();
            const slot = slots[pins.length - 1];
            button.closest('.finish-chip').classList.add('is-pinned');
            button.setAttribute('aria-pressed', 'true');
            await flyTo(button, slot);
            renderBoard(id);
            if (!reducedMotion.matches) {
                slot.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1.03)', offset: .6 }, { transform: 'scale(1)' }], { duration: 420, easing: ease });
            }
        }

        wall.addEventListener('click', event => {
            const button = event.target.closest('button[data-finish]');
            if (button) toggle(button.dataset.finish, button);
        });

        slotsHost.addEventListener('click', event => {
            const remove = event.target.closest('[data-remove]');
            if (!remove) return;
            pins = pins.filter(id => id !== remove.dataset.remove);
            savePins();
            renderBoard();
        });

        // Look closer: on devices with a pointer, the swatch magnifies under it
        wall.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse') return;
            const swatch = event.target.closest('.finish-swatch');
            if (!swatch) return;
            const box = swatch.getBoundingClientRect();
            swatch.style.setProperty('--zx', `${((event.clientX - box.left) / box.width) * 100}%`);
            swatch.style.setProperty('--zy', `${((event.clientY - box.top) / box.height) * 100}%`);
        });

        // Filters: chips that leave shrink away, the rest glide to their new places
        filtersHost.addEventListener('click', event => {
            const button = event.target.closest('button[data-family]');
            if (!button) return;
            filtersHost.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
            const family = button.dataset.family;
            const before = new Map(chips.map(chip => [chip, chip.getBoundingClientRect()]));
            chips.forEach(chip => { chip.hidden = family !== 'all' && chip.dataset.family !== family; });
            if (reducedMotion.matches) return;
            chips.forEach(chip => {
                if (chip.hidden) return;
                const was = before.get(chip);
                const now = chip.getBoundingClientRect();
                if (!was.width) {
                    chip.animate([{ opacity: 0, transform: `rotate(var(--tilt)) scale(.9)` }, { opacity: 1, transform: `rotate(var(--tilt)) scale(1)` }], { duration: 420, easing: ease });
                    return;
                }
                const dx = was.left - now.left;
                const dy = was.top - now.top;
                if (dx || dy) {
                    chip.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 560, easing: ease });
                }
            });
        });

        send.addEventListener('click', event => {
            if (!pins.length) {
                event.preventDefault();
                hint.textContent = 'Pin at least one finish first.';
                return;
            }
            const line = `Finishes I pinned on the website: ${pins.map(id => `${byId[id].name} (${byId[id].project})`).join('; ')}`;
            mergeIntoDraft({}, line, 'Finishes I pinned on the website:');
        });

        // The board is dealt onto the wall the first time it comes into view
        onceVisible(wall, () => {
            section.classList.add('is-dealt');
            if (reducedMotion.matches) return;
            chips.forEach((chip, index) => {
                chip.animate([
                    { opacity: 0, transform: `translate3d(0, 46px, 0) rotate(calc(var(--tilt) * 4)) scale(.94)` },
                    { opacity: 1, transform: `translate3d(0, 0, 0) rotate(var(--tilt)) scale(1)` }
                ], { duration: 900, delay: index * 55, easing: ease, fill: 'backwards' });
            });
        }, .15);

        // On phones the board rides along the bottom; keep the chat button out of its way
        const chat = document.querySelector('.social-float');
        if (chat && 'IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                chat.classList.toggle('is-tucked', entry.isIntersecting && window.innerWidth <= 820);
            }, { threshold: 0 }).observe(wall);
        }

        renderBoard();
    }

    /* =====================================================================
       3. Where we build
       ===================================================================== */
    // Neighbourhood-level positions for each project (latitude, longitude).
    // Add a line here when a new project is published; projects without one
    // are left off the map. "north" marks a project beyond the top edge.
    const PROJECT_PLACES = {
        'acosta-sunroom': [14.6185, 121.1205],
        'ash-condo': [14.5867, 121.0453],
        'bgc-tower': [14.5509, 121.0480],
        'l-residence': [14.5335, 121.0503],
        'sotto-condo': [14.6091, 121.0791],
        'vilan-kitchen': [14.7270, 121.0420],
        'wong-condo': [14.6033, 121.0503],
        'gala-residence': 'north'
    };
    const STUDIO = { name: 'Prima studio', place: 'Las Piñas', at: [14.4314, 120.9985] };
    const MAP_LABELS = [
        { text: 'Manila Bay', at: [14.53, 120.875], water: true },
        { text: 'Laguna de Bay', at: [14.4, 121.205], water: true },
        { text: 'Rizal', at: [14.68, 121.205] },
        { text: 'Cavite', at: [14.375, 120.9] },
        { text: 'Bulacan', at: [14.785, 121.06] },
        { text: 'Metro Manila', at: [14.645, 121.005], zone: true }
    ];

    function initCoverage() {
        const section = document.getElementById('coverage');
        const stage = document.getElementById('coverageSvg');
        const list = document.getElementById('coverageList');
        const data = window.PRIMA_COVERAGE_MAP;
        if (!section || !stage || !list || !data) return;

        const { lon0, lat1, cos, k } = data.projection;
        const project = ([lat, lon]) => [(lon - lon0) * cos * k, (lat1 - lat) * k];
        stage.setAttribute('viewBox', `0 0 ${data.width} ${data.height}`);

        const land = svg('g', { class: 'map-land' }, stage);
        data.provinces.forEach(province => svg('path', { d: province.d }, land));
        const zone = svg('g', { class: 'map-zone' }, stage);
        data.cities.forEach(city => svg('path', { d: city.d }, zone));
        const labels = svg('g', { class: 'map-labels' }, stage);
        MAP_LABELS.forEach(item => {
            const [x, y] = project(item.at);
            const text = svg('text', { x, y, 'text-anchor': 'middle', class: item.water ? 'is-water' : item.zone ? 'is-zone' : '' }, labels);
            text.textContent = item.text;
        });

        const [sx, sy] = project(STUDIO.at);
        const routes = svg('g', { class: 'map-routes' }, stage);
        const pins = svg('g', { class: 'map-pins' }, stage);

        const projects = (window.PRIMA_PROJECTS || []).filter(item => PROJECT_PLACES[item.id]);
        const entries = projects.map((item, index) => {
            const place = PROJECT_PLACES[item.id];
            const north = place === 'north';
            const [x, y] = north ? [Math.max(60, sx - 300), 18] : project(place);
            const dx = x - sx;
            const dy = y - sy;
            const bend = north ? -.18 : (index % 2 ? .22 : -.22);
            const cx = sx + dx / 2 - dy * bend;
            const cy = sy + dy / 2 + dx * bend;
            const route = svg('path', { d: `M${sx} ${sy}Q${cx} ${cy} ${x} ${y}`, pathLength: 1, 'data-id': item.id, class: north ? 'is-north' : '' }, routes);
            const pin = svg('g', { class: `map-pin${north ? ' is-north' : ''}`, transform: `translate(${x} ${y})`, 'data-id': item.id }, pins);
            const body = svg('g', { class: 'map-pin-body' }, pin);
            if (north) {
                svg('path', { class: 'map-north-arrow', d: 'M0 22V-2M-7 6 0-2l7 8' }, body);
            } else {
                svg('rect', { x: -6, y: -6, width: 12, height: 12, transform: 'rotate(45)' }, body);
            }
            const tag = svg('text', { x: 14, y: north ? 10 : 5, class: 'map-pin-label' }, pin);
            tag.textContent = item.title;
            return { item, route, pin, body, north };
        });

        // The studio: the gold mark, labelled
        const studio = svg('g', { class: 'map-studio', transform: `translate(${sx} ${sy})` }, stage);
        const markScale = 38 / 826;
        const mark = svg('g', { transform: `translate(${-19} ${-789 * markScale / 2}) scale(${markScale})` }, studio);
        ['M0 189 343 0l175 109-329 191v489L0 679Z', 'M248 394 526 241l197 124-277 154v270L248 679Z', 'M585 635l124-72 117 72-117 73Z']
            .forEach(d => svg('path', { d }, mark));
        const studioLabel = svg('text', { x: 28, y: 6, class: 'map-studio-label' }, studio);
        studioLabel.textContent = `${STUDIO.name}, ${STUDIO.place}`;

        list.innerHTML = entries.map(({ item, north }) => `
            <li>
                <button type="button" class="project-open" data-project-id="${item.id}" data-map-id="${item.id}">
                    <strong>${item.title}</strong>
                    <span>${item.location}${north ? ' · north of the map' : ''}</span>
                </button>
            </li>`).join('');

        function activate(id) {
            stage.classList.toggle('has-active', Boolean(id));
            entries.forEach(entry => {
                const on = entry.item.id === id;
                entry.route.classList.toggle('is-active', on);
                entry.pin.classList.toggle('is-active', on);
            });
            list.querySelectorAll('button').forEach(button => button.classList.toggle('is-active', button.dataset.mapId === id));
        }
        list.addEventListener('pointerover', event => activate(event.target.closest('[data-map-id]')?.dataset.mapId || null));
        list.addEventListener('pointerleave', () => activate(null));
        list.addEventListener('focusin', event => activate(event.target.closest('[data-map-id]')?.dataset.mapId || null));
        list.addEventListener('focusout', () => activate(null));
        pins.addEventListener('pointerover', event => activate(event.target.closest('[data-id]')?.dataset.id || null));
        pins.addEventListener('pointerleave', () => activate(null));

        onceVisible(stage, () => {
            section.classList.add('is-drawn');
            if (reducedMotion.matches) return;
            zone.animate([{ clipPath: 'circle(0% at 46% 76%)' }, { clipPath: 'circle(80% at 46% 76%)' }], { duration: 1600, easing: ease, fill: 'backwards' });
            [...mark.children].forEach((piece, index) => {
                piece.animate([{ opacity: 0, transform: `translate(${[-1500, 1300, 1600][index]}px, ${[-1100, -1500, 1300][index]}px)` }, { opacity: 1, transform: 'none' }],
                    { duration: 900, delay: 200 + index * 90, easing: ease, fill: 'backwards' });
            });
            entries.forEach(({ route, body }, index) => {
                const delay = 700 + index * 160;
                route.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, delay, easing: ease, fill: 'backwards' });
                body.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }],
                    { duration: 600, delay: delay + 800, easing: ease, fill: 'backwards' });
            });
        }, .3);
    }

    /* =====================================================================
       4. Budget planner (sample rates, flagged on the page)
       ===================================================================== */
    // SAMPLE pesos per square metre for design + build. Replace with the
    // studio's own ranges before this section is switched on.
    const BUDGET_RATES = { bare: 8000, standard: 15000, mid: 25000, luxury: 40000 };
    const BUDGET_TYPES = [
        { value: 'CONDOMINIUM', label: 'Condominium', factor: 1 },
        { value: 'PRIVATE RESIDENCE', label: 'House', factor: 1.15 },
        { value: 'OFFICE', label: 'Office', factor: .9 },
        { value: 'RETAIL', label: 'Retail', factor: .95 },
        { value: 'CLINIC', label: 'Clinic', factor: 1.2 },
        { value: 'RESTAURANT/ F&B', label: 'Restaurant / café', factor: 1.3 }
    ];
    // Finish levels named by the owner (2026-12-08). The notes and scope lines
    // are SAMPLE wording, like the rates: replace with the studio's own.
    const BUDGET_LEVELS = [
        { key: 'bare', name: 'Bare Finish', note: 'Walls, ceiling and basic points, ready to finish', scope: ['Space planning and design', 'Walls and ceiling, primed', 'Basic electrical and plumbing points'] },
        { key: 'standard', name: 'Standard Finish', note: 'Clean, durable everyday finishes', scope: ['Everything in Bare Finish', 'Tiles, paint and standard fixtures', 'Lighting, doors and hardware'] },
        { key: 'mid', name: 'Semi to Mid', note: 'Built-ins, better materials and lighting', scope: ['Everything in Standard Finish', 'Custom cabinetry and built-ins', 'Cove and accent lighting'] },
        { key: 'luxury', name: 'Elegant / Luxury Finish', note: 'Premium materials, feature walls and styling', scope: ['Everything in Semi to Mid', 'Premium stone, feature walls and custom pieces', 'Furniture and full styling'] }
    ];
    // When the work starts. `years` drives the inflation guide (the middle of each
    // window, or the exact year); `form` is the
    // matching answer on the studio's inquiry form (exact Google option text).
    const BUDGET_STARTS = [
        { value: 'now', label: 'Within 1 month', years: 0, form: 'WITHIN 1 MONTH' },
        { value: '1-3m', label: '1–3 months', years: 2 / 12, form: '1-3 MONTHS' },
        { value: '3-6m', label: '3–6 months', years: 4.5 / 12, form: '3-6 MONTHS' },
        { value: '6-12m', label: '6–12 months', years: 9 / 12, form: '6-12 MONTHS' },
        { value: '1y', label: 'In 1 year', years: 1, form: '6-12 MONTHS' },
        { value: '2y', label: 'In 2 years', years: 2, form: 'MORE THAN 1 YEAER' },
        { value: '3y', label: 'In 3 years', years: 3, form: 'MORE THAN 1 YEAER' },
        { value: '4y', label: 'In 4 years', years: 4, form: 'MORE THAN 1 YEAER' },
        { value: '5y', label: 'In 5 years', years: 5, form: 'MORE THAN 1 YEAER' }
    ];
    // Construction cost inflation guide: the low end of the range grows 3% a
    // year and the high end 8% a year (owner, 2026-12-08).
    const INFLATION = { low: .03, high: .08 };
    // The budget bands on the studio's form, as millions of pesos
    const FORM_BANDS = [
        { value: 'Below 1M', label: 'Below ₱1M', min: 0, max: 1 }, { value: '1M-1.5M', label: '₱1M – 1.5M', min: 1, max: 1.5 },
        { value: '2M - 3M', label: '₱2M – 3M', min: 2, max: 3 }, { value: '3M - 5M', label: '₱3M – 5M', min: 3, max: 5 },
        { value: '5M - 8M', label: '₱5M – 8M', min: 5, max: 8 }, { value: '8M - 10M', label: '₱8M – 10M', min: 8, max: 10 },
        { value: '10M - 20M', label: '₱10M – 20M', min: 10, max: 20 }, { value: '20M - 50M', label: '₱20M – 50M', min: 20, max: 50 },
        { value: 'above 50M', label: 'Above ₱50M', min: 50, max: Infinity }
    ];

    function closestBand(millions) {
        return FORM_BANDS.reduce((best, band) => {
            const distance = millions < band.min ? band.min - millions : millions > band.max ? millions - band.max : 0;
            return distance < best.distance ? { band, distance } : best;
        }, { band: FORM_BANDS[0], distance: Infinity }).band;
    }

    function chipGroup(host, name, options, checkedValue) {
        host.innerHTML = options.map(option => `
            <label class="planner-chip">
                <input type="radio" name="${name}" value="${option.value}"${option.value === checkedValue ? ' checked' : ''}>
                <span>${option.label}</span>
            </label>`).join('');
    }

    function buildRoom(stage) {
        // An isometric room drawn from simple boxes; each finish level adds a layer.
        const C = Math.cos(Math.PI / 6);
        const iso = (x, y, z) => [(x - y) * C, (x + y) * .5 - z];
        const pt = (x, y, z) => iso(x, y, z).map(value => value.toFixed(1)).join(' ');
        const poly = points => `M${points.map(([x, y, z]) => pt(x, y, z)).join('L')}Z`;
        const line = (a, b) => `M${pt(...a)}L${pt(...b)}`;
        const box = (x, y, z, w, d, h) => [
            poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]),
            poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]]),
            poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])
        ].join('');
        const W = 300;
        const H = 170;

        const scaler = svg('g', { class: 'room-scaler' }, stage);
        const room = svg('g', { class: 'room-iso', transform: 'translate(320 182)' }, scaler);
        const layer = (level, className) => svg('g', { class: `room-layer-${level} ${className || ''}`, 'data-level': level }, room);

        const shell = layer(0);
        const grid = svg('g', { class: 'room-grid' }, shell);
        [poly([[0, 0, 0], [W, 0, 0], [W, W, 0], [0, W, 0]]),
            poly([[0, 0, 0], [0, W, 0], [0, W, H], [0, 0, H]]),
            poly([[0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H]])
        ].forEach((d, index) => svg('path', { d, class: index ? 'room-wall' : 'room-floor', pathLength: 1 }, shell));

        const essentials = layer(1);
        [poly([[0, 70, 0], [0, 130, 0], [0, 130, 120], [0, 70, 120]]),
            poly([[150, 0, 50], [260, 0, 50], [260, 0, 135], [150, 0, 135]]),
            line([205, 0, 50], [205, 0, 135]),
            line([150, 150, H], [150, 150, H - 34]),
            poly([[136, 150, H - 34], [164, 150, H - 34], [164, 150, H - 44], [136, 150, H - 44]])
        ].forEach(d => svg('path', { d, pathLength: 1 }, essentials));

        const considered = layer(2);
        [box(0, 160, 0, 34, 120, 90),
            line([0, 0, H - 12], [0, W, H - 12]), line([0, 0, H - 12], [W, 0, H - 12]),
            line([40, 0, 120], [120, 0, 120]), line([40, 0, 92], [120, 0, 92]),
            line([0, 172, 45], [34, 172, 45]), line([0, 220, 45], [34, 220, 45])
        ].forEach(d => svg('path', { d, pathLength: 1, class: 'is-gold' }, considered));

        const signature = layer(3);
        const fluting = [];
        for (let x = 30; x <= 130; x += 12) fluting.push(line([x, 0, 6], [x, 0, 84]));
        [fluting.join(''),
            poly([[90, 120, 0], [230, 120, 0], [230, 250, 0], [90, 250, 0]]),
            box(130, 150, 0, 110, 46, 26), box(130, 182, 26, 110, 14, 30),
            box(150, 215, 0, 30, 30, 22),
            poly([[0, 40, 70], [0, 62, 70], [0, 62, 110], [0, 40, 110]]),
            line([220, 220, H], [220, 220, 80]), poly([[208, 220, 80], [232, 220, 80], [226, 220, 66], [214, 220, 66]])
        ].forEach(d => svg('path', { d, pathLength: 1, class: 'is-rust' }, signature));

        function setGrid(area) {
            grid.innerHTML = '';
            const n = Math.max(3, Math.min(14, Math.round(Math.sqrt(area) / 1.3)));
            const step = W / n;
            let d = '';
            for (let i = 1; i < n; i++) {
                d += line([i * step, 0, 0], [i * step, W, 0]) + line([0, i * step, 0], [W, i * step, 0]);
            }
            svg('path', { d }, grid);
        }

        return {
            set(area, level) {
                const t = (Math.sqrt(area) - Math.sqrt(20)) / (Math.sqrt(400) - Math.sqrt(20));
                scaler.style.transform = `scale(${(.78 + .22 * t).toFixed(3)})`;
                setGrid(area);
                room.querySelectorAll('[data-level]').forEach(group => {
                    group.classList.toggle('is-on', Number(group.dataset.level) <= level + 1);
                });
            }
        };
    }

    function initBudget() {
        const section = document.getElementById('budget');
        const form = document.getElementById('budgetForm');
        if (!section || !form) return;
        const area = document.getElementById('budgetArea');
        const areaOut = document.getElementById('budgetAreaOut');
        const low = document.getElementById('budgetLow');
        const high = document.getElementById('budgetHigh');
        const bandOut = document.getElementById('budgetBand');
        const scope = document.getElementById('budgetScope');
        const send = document.getElementById('budgetSend');

        chipGroup(document.getElementById('budgetTypes'), 'budgetType', BUDGET_TYPES, 'CONDOMINIUM');
        chipGroup(document.getElementById('budgetStarts'), 'budgetStart', BUDGET_STARTS, '3-6m');
        const inflationNote = document.getElementById('budgetInflation');
        document.getElementById('budgetLevels').innerHTML = BUDGET_LEVELS.map((level, index) => `
            <label class="planner-level">
                <input type="radio" name="budgetLevel" value="${level.key}"${index === 1 ? ' checked' : ''}>
                <span><strong>${level.name}</strong><small>${level.note}</small></span>
            </label>`).join('');

        const room = buildRoom(document.getElementById('budgetRoom'));
        let shown = { low: 0, high: 0 };
        let tween = 0;
        let current = null;

        function animateNumbers(toLow, toHigh) {
            cancelAnimationFrame(tween);
            const from = { ...shown };
            if (reducedMotion.matches) {
                shown = { low: toLow, high: toHigh };
                low.textContent = peso(toLow);
                high.textContent = peso(toHigh);
                return;
            }
            const start = performance.now();
            const step = now => {
                const t = smooth((now - start) / 520);
                shown = { low: from.low + (toLow - from.low) * t, high: from.high + (toHigh - from.high) * t };
                low.textContent = peso(shown.low);
                high.textContent = peso(shown.high);
                if (t < 1) tween = requestAnimationFrame(step);
            };
            tween = requestAnimationFrame(step);
        }

        function update() {
            const type = BUDGET_TYPES.find(item => item.value === form.elements.budgetType.value) || BUDGET_TYPES[0];
            const levelIndex = Math.max(0, BUDGET_LEVELS.findIndex(item => item.key === form.elements.budgetLevel.value));
            const level = BUDGET_LEVELS[levelIndex];
            const sqm = Number(area.value);
            areaOut.textContent = `${sqm} sqm`;
            area.style.setProperty('--fill', `${((sqm - Number(area.min)) / (Number(area.max) - Number(area.min))) * 100}%`);
            const start = BUDGET_STARTS.find(item => item.value === form.elements.budgetStart.value) || BUDGET_STARTS[0];
            const mid = BUDGET_RATES[level.key] * sqm * type.factor;
            const today = { low: mid * .85, high: mid * 1.15 };
            const range = {
                low: Math.round(today.low * Math.pow(1 + INFLATION.low, start.years) / 1e4) * 1e4,
                high: Math.round(today.high * Math.pow(1 + INFLATION.high, start.years) / 1e4) * 1e4
            };
            animateNumbers(range.low, range.high);
            inflationNote.innerHTML = start.years
                ? `Includes a price-increase guide of 3% to 8% a year for a start ${/^In /.test(start.label) ? start.label.toLowerCase() : 'in ' + start.label.toLowerCase()}. Starting now, the same work is about <strong>${peso(Math.round(today.low / 1e4) * 1e4)} to ${peso(Math.round(today.high / 1e4) * 1e4)}</strong>.`
                : 'Starting within a month: today’s prices, no increase added.';
            const band = closestBand((range.low + range.high) / 2 / 1e6);
            bandOut.textContent = band.label;
            scope.innerHTML = level.scope.map(item => `<li>${item}</li>`).join('');
            room.set(sqm, levelIndex - 1); // Bare Finish draws the empty shell, each level after adds a layer
            current = { type, sqm, band, start };
        }

        form.addEventListener('input', update);
        form.addEventListener('change', update);
        form.addEventListener('submit', event => event.preventDefault());
        send.addEventListener('click', () => {
            if (!current) return;
            mergeIntoDraft({ projectType: current.type.value, floorArea: current.sqm, budget: current.band.value, start: current.start.form });
        });
        onceVisible(section, () => section.classList.add('is-drawn'), .2);
        update();
    }

    /* =====================================================================
       5. Move-in planner (sample durations, flagged on the page)
       ===================================================================== */
    const PHASES = ['Consultation & site visit', 'Design', 'Permits & approvals', 'Build', 'Styling & turnover'];
    // SAMPLE weeks per phase. Replace with the studio's own before launch.
    const KINDS = [
        { value: 'condo', label: 'Condo refresh', weeks: [1, 3, 2, 6, 1] },
        { value: 'home', label: 'Full home renovation', weeks: [2, 6, 4, 16, 2] },
        { value: 'fitout', label: 'Commercial fit-out', weeks: [1, 4, 3, 8, 1] }
    ];
    const DEADLINES = [
        { value: 'BEFORE CHRISTMAS', label: 'Before Christmas', month: 11, day: 25 },
        { value: 'BEFORE NEW YEAR', label: 'Before New Year', month: 0, day: 1 },
        { value: 'BEFORE SUMMER VACATION', label: 'Before summer vacation', month: 3, day: 1 },
        { value: 'BEFORE THE SCHOOL YEAR STARTS', label: 'Before the school year', month: 5, day: 15 }
    ];
    const DAY = 864e5;

    function nextDate(month, day, today) {
        let date = new Date(today.getFullYear(), month, day);
        if (date - today < DAY) date = new Date(today.getFullYear() + 1, month, day);
        return date;
    }

    function startBucket(weeksAway) {
        if (weeksAway <= 4.5) return 'WITHIN 1 MONTH';
        if (weeksAway <= 13) return '1-3 MONTHS';
        if (weeksAway <= 26) return '3-6 MONTHS';
        if (weeksAway <= 52) return '6-12 MONTHS';
        return 'MORE THAN 1 YEAER';
    }

    function initTimeline() {
        const section = document.getElementById('timeline');
        const form = document.getElementById('timelineForm');
        const chart = document.getElementById('timelineChart');
        if (!section || !form || !chart) return;
        const verdict = document.getElementById('timelineVerdict');
        const detail = document.getElementById('timelineDetail');
        const send = document.getElementById('timelineSend');
        const format = date => date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
        const formatShort = date => date.toLocaleDateString('en-PH', { month: 'short' });

        chipGroup(document.getElementById('timelineDeadlines'), 'deadline', DEADLINES, 'BEFORE THE SCHOOL YEAR STARTS');
        chipGroup(document.getElementById('timelineKinds'), 'kind', KINDS, 'condo');

        chart.innerHTML = `
            <div class="timeline-axis" aria-hidden="true"></div>
            <ol class="timeline-rows">${PHASES.map(phase => `
                <li><span class="timeline-phase">${phase}<small></small></span><span class="timeline-track"><span class="timeline-bar"></span></span></li>`).join('')}
            </ol>
            <span class="timeline-today" aria-hidden="true"><span>Today</span></span>
            <span class="timeline-deadline" aria-hidden="true"><span></span></span>`;
        const axis = chart.querySelector('.timeline-axis');
        const bars = [...chart.querySelectorAll('.timeline-bar')];
        const weekLabels = [...chart.querySelectorAll('.timeline-phase small')];
        const deadlineFlag = chart.querySelector('.timeline-deadline span');
        let current = null;
        let animateNext = false;

        function update() {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const deadlineOption = DEADLINES.find(item => item.value === form.elements.deadline.value) || DEADLINES[0];
            const kind = KINDS.find(item => item.value === form.elements.kind.value) || KINDS[0];
            const deadline = nextDate(deadlineOption.month, deadlineOption.day, today);
            const availableWeeks = (deadline - today) / DAY / 7;
            const neededWeeks = kind.weeks.reduce((sum, value) => sum + value, 0);
            const tight = neededWeeks > availableWeeks;
            const squeeze = tight ? availableWeeks / neededWeeks : 1;
            const startWeek = tight ? 0 : availableWeeks - neededWeeks;
            const latestStart = new Date(today.getTime() + startWeek * 7 * DAY);

            // month ticks between today and the deadline
            const ticks = [];
            const cursor = new Date(today.getFullYear(), today.getMonth() + 1, 1);
            while (cursor < deadline) {
                ticks.push({ at: ((cursor - today) / DAY / 7) / availableWeeks, label: formatShort(cursor) });
                cursor.setMonth(cursor.getMonth() + 1);
            }
            const every = Math.ceil(ticks.length / 8);
            axis.innerHTML = ticks.filter((_, index) => index % every === 0)
                .map(tick => `<span style="left:${(tick.at * 100).toFixed(2)}%">${tick.label}</span>`).join('');

            let week = startWeek;
            bars.forEach((bar, index) => {
                const length = kind.weeks[index] * squeeze;
                bar.style.left = `${(week / availableWeeks) * 100}%`;
                bar.style.width = `${(length / availableWeeks) * 100}%`;
                weekLabels[index].textContent = `${kind.weeks[index]} week${kind.weeks[index] === 1 ? '' : 's'}`;
                week += length;
            });
            section.classList.toggle('is-tight', tight);
            deadlineFlag.textContent = `${deadlineOption.label.replace('Before ', '')}, ${format(deadline)}`;

            if (tight) {
                verdict.textContent = 'That’s tight.';
                detail.textContent = `A ${kind.label.toLowerCase()} usually needs about ${neededWeeks} weeks, and ${deadlineOption.label.toLowerCase()} is ${Math.max(0, Math.round(availableWeeks))} weeks away. Some phases would have to overlap. Message us this week and we’ll tell you honestly what fits.`;
            } else {
                const spare = Math.floor(availableWeeks - neededWeeks);
                verdict.textContent = `Start by ${format(latestStart)}.`;
                detail.textContent = `A ${kind.label.toLowerCase()} usually needs about ${neededWeeks} weeks, so starting then leaves room to finish ${deadlineOption.label.toLowerCase()}.${spare > 0 ? ` Today you have ${spare} week${spare === 1 ? '' : 's'} to spare.` : ''}`;
            }

            if (animateNext && !reducedMotion.matches) {
                bars.forEach((bar, index) => {
                    bar.animate([{ transform: 'scaleX(0)', opacity: .3 }, { transform: 'scaleX(1)', opacity: 1 }],
                        { duration: 700, delay: index * 70, easing: ease, fill: 'backwards' });
                });
            }
            animateNext = true;
            current = { deadline: deadlineOption.value, start: tight ? 'WITHIN 1 MONTH' : startBucket(startWeek) };
        }

        form.addEventListener('change', update);
        form.addEventListener('submit', event => event.preventDefault());
        send.addEventListener('click', () => {
            if (current) mergeIntoDraft({ deadline: current.deadline, start: current.start });
        });
        animateNext = false;
        update();
        onceVisible(chart, () => {
            section.classList.add('is-drawn');
            if (reducedMotion.matches) return;
            bars.forEach((bar, index) => {
                bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 900, delay: 200 + index * 110, easing: ease, fill: 'backwards' });
            });
        }, .3);
    }

    initOneTeam();
    initFinishes();
    initCoverage();
    initBudget();
    initTimeline();
}());
