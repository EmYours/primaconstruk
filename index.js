const siteHeader = document.getElementById('siteHeader');
const menuToggle = document.getElementById('menuToggle');
const mobileNav = document.getElementById('mobileNav');
const socialFloat = document.querySelector('.social-float');
const heroStage = document.querySelector('.hero-stage');
const hero = document.getElementById('hero');
const heroCopy = document.getElementById('heroCopy');
const scrollProgress = document.getElementById('scrollProgress');
const parallaxImages = document.querySelectorAll('.project-image img, .material-wide img, .material-tall img, .studio-visual img');
const revealElements = [...document.querySelectorAll('.reveal')];
const roomAssembly = document.getElementById('roomAssembly');
const roomScene = document.getElementById('roomScene');
const roomCanvas = roomScene?.querySelector('.room-canvas');
const roomAssemblyCopy = document.getElementById('roomAssemblyCopy');
const roomAssemblyLabel = document.getElementById('roomAssemblyLabel');
const roomAssemblyProgress = document.getElementById('roomAssemblyProgress');
const roomSofaLayer = document.getElementById('roomSofaLayer');
const roomDiningLayer = document.getElementById('roomDiningLayer');
const roomFinalLayer = document.getElementById('roomFinalLayer');
const studioSection = document.getElementById('studio');
const studioStoryStack = document.getElementById('studioStoryStack');
const studioStoryKicker = document.getElementById('studioStoryKicker');
const studioStoryTitle = document.getElementById('studioStoryTitle');
const studioStoryMeta = document.getElementById('studioStoryMeta');
const studioStoryBio = document.getElementById('studioStoryBio');
const studioStoryNote = document.getElementById('studioStoryNote');
const studioStoryCount = document.getElementById('studioStoryCount');
const studioPerson = document.getElementById('studioPerson');
const comparison = document.getElementById('comparison');
const comparisonRange = document.getElementById('comparisonRange');
const beforeImage = document.getElementById('beforeImage');
const afterWrap = document.getElementById('afterWrap');
const afterImage = document.getElementById('afterImage');
const comparisonLine = document.getElementById('comparisonLine');
const projectDialog = document.getElementById('projectDialog');
const dialogContent = document.getElementById('dialogContent');
const dialogClose = document.getElementById('dialogClose');
const projectIndex = document.getElementById('projectIndex');
const projectFilters = document.getElementById('projectFilters');
const projectArchiveCount = document.getElementById('projectArchiveCount');
const projectArchiveMore = document.getElementById('projectArchiveMore');

const escapeHTML = (value = '') => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

const studioStories = window.PRIMA_STUDIO_STORIES || [];
let studioStoryFrames = [];
let activeStudioStory = -1;

function renderStudioStories() {
    if (!studioStoryStack || !studioStories.length) return;

    const allowedTones = new Set(['clay', 'olive', 'stone']);
    studioStoryStack.innerHTML = studioStories.map((story, index) => {
        const tone = allowedTones.has(story.tone) ? story.tone : ['clay', 'olive', 'stone'][index % 3];
        const fit = story.fit === 'contain' ? 'contain' : 'cover';
        const visual = story.image
            ? `<img src="${escapeHTML(story.image)}" alt="${escapeHTML(story.alt || story.title)}" loading="lazy" decoding="async">`
            : `<div class="studio-story-placeholder" role="img" aria-label="${escapeHTML(story.title)} image placeholder"><span>Project image placeholder</span><strong>${String(index + 1).padStart(2, '0')}</strong></div>`;

        return `<figure class="studio-story-frame" data-tone="${tone}" data-fit="${fit}">${visual}</figure>`;
    }).join('');

    studioStoryFrames = [...studioStoryStack.querySelectorAll('.studio-story-frame')];
}

function setActiveStudioStory(index) {
    if (!studioStories.length || index === activeStudioStory) return;
    const story = studioStories[index];
    activeStudioStory = index;

    const isFirstRender = !studioPerson?.dataset.ready;
    if (studioStoryKicker) studioStoryKicker.textContent = story.kicker || '';
    if (studioStoryTitle) studioStoryTitle.textContent = story.title || '';
    if (studioStoryMeta) studioStoryMeta.textContent = story.meta || '';
    if (studioStoryBio) {
        studioStoryBio.textContent = story.bio || '';
        studioStoryBio.hidden = !story.bio;
    }
    if (studioStoryNote) studioStoryNote.hidden = !(story.bio && story.bioSample);
    if (studioStoryCount) {
        const pad = number => String(number).padStart(2, '0');
        studioStoryCount.textContent = `${pad(index + 1)} / ${pad(studioStories.length)}`;
    }

    // The panel follows the photo: a short rise as each person arrives.
    if (studioPerson) {
        studioPerson.dataset.ready = 'true';
        if (!isFirstRender && !reducedMotionQuery.matches && studioPerson.animate) {
            studioPerson.animate(
                [{ opacity: 0, transform: 'translate3d(0, .75rem, 0)' }, { opacity: 1, transform: 'none' }],
                { duration: 520, easing: 'cubic-bezier(.22, 1, .36, 1)' }
            );
        }
    }
}

renderStudioStories();

if (studioSection && 'IntersectionObserver' in window) {
    const studioPreload = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        studioStoryStack?.querySelectorAll('img[loading="lazy"]').forEach(image => { image.loading = 'eager'; });
        studioPreload.disconnect();
    }, { rootMargin: '1500px 0px' });
    studioPreload.observe(studioSection);
}

// On phones the chat button steps aside while reading down the page and
// comes back as soon as the visitor scrolls up.
let lastScrollY = window.scrollY;
function updateHeader() {
    const y = window.scrollY;
    siteHeader?.classList.toggle('scrolled', y > 24);

    const delta = y - lastScrollY;
    if (Math.abs(delta) > 6) {
        const away = window.innerWidth <= 820 && delta > 0 && y > window.innerHeight * .5;
        socialFloat?.classList.toggle('is-away', away);
        lastScrollY = y;
    }
}

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let motionFrame = 0;

const clamp = (value, minimum = 0, maximum = 1) => Math.min(maximum, Math.max(minimum, value));
const smoothStep = value => {
    const progress = clamp(value);
    return progress * progress * (3 - (2 * progress));
};

function setAssemblyLayer(element, progress, startX, startY, startScale = .96) {
    if (!element) return;
    element.style.opacity = String(progress);
    element.style.transform = `translate3d(${(1 - progress) * startX}vw, ${(1 - progress) * startY}vh, 0) scale(${startScale + ((1 - startScale) * progress)})`;
}

// On phones the room photo is wider than the screen; centre the view on a
// point of the photo given as a fraction of its width. `zoom` (0 to 1) then
// pulls back until nearly the whole photo fits the width, so the finished
// room is seen as a whole at the end.
function panRoomCanvas(focus, zoom = 0) {
    if (!roomCanvas || !roomScene) return;
    if (window.innerWidth > 820) {
        ['--room-pan', '--room-pan-y', '--room-zoom'].forEach(name => roomCanvas.style.removeProperty(name));
        roomScene.style.removeProperty('--room-shade');
        return;
    }
    const sceneWidth = roomScene.clientWidth;
    const sceneHeight = roomScene.clientHeight;
    const canvasWidth = roomCanvas.offsetWidth;
    const pan = clamp((sceneWidth / 2) - (focus * canvasWidth), sceneWidth - canvasWidth, 0);
    // End a little short of the full photo: the bare wall at each edge is
    // trimmed so the room reads larger. 1 would fit the whole width.
    const finalView = .76;
    const fit = Math.min(1, sceneWidth / Math.max(1, canvasWidth * finalView));
    const scale = 1 + ((fit - 1) * zoom);
    // Sit the fitted photo a little above centre, clear of the status line.
    const offsetY = sceneHeight * (1 - fit) * .44 * zoom;
    // Centre the fitted photo horizontally as the view pulls back.
    const fittedPan = (sceneWidth - (canvasWidth * fit)) / 2;
    roomCanvas.style.setProperty('--room-pan', `${(pan + ((fittedPan - pan) * zoom)).toFixed(1)}px`);
    roomCanvas.style.setProperty('--room-pan-y', `${offsetY.toFixed(1)}px`);
    roomCanvas.style.setProperty('--room-zoom', scale.toFixed(4));
    roomScene.style.setProperty('--room-shade', String(1 - zoom));
}

function updateRoomAssembly() {
    if (!roomAssembly || !roomScene) return;

    if (reducedMotionQuery.matches) {
        panRoomCanvas(.52);
        [roomSofaLayer, roomDiningLayer]
            .forEach(layer => {
                if (layer) layer.style.opacity = '0';
            });
        if (roomFinalLayer) roomFinalLayer.style.opacity = '1';
        if (roomAssemblyCopy) {
            roomAssemblyCopy.style.opacity = '1';
            roomAssemblyCopy.style.transform = 'none';
        }
        if (roomAssemblyProgress) roomAssemblyProgress.style.transform = 'scaleX(1)';
        if (roomAssemblyLabel) roomAssemblyLabel.textContent = '04 / The complete room';
        return;
    }

    const bounds = roomAssembly.getBoundingClientRect();
    const scrollDistance = Math.max(1, roomAssembly.offsetHeight - window.innerHeight);
    const progress = clamp(-bounds.top / scrollDistance);
    const sofaProgress = smoothStep((progress - .08) / .24);
    const diningProgress = smoothStep((progress - .38) / .22);
    const finalProgress = smoothStep((progress - .72) / .18);
    const compact = window.innerWidth <= 820;
    const copyExit = compact ? smoothStep((progress - .3) / .14) : smoothStep((progress - .52) / .15);

    // The view follows the action on phones: window wall, then the sofa,
    // then the dining set, then the whole room.
    const panStops = [[0, .5], [.22, .3], [.5, .76], [.8, .52]];
    let focus = panStops[panStops.length - 1][1];
    for (let i = 0; i < panStops.length - 1; i++) {
        const [fromAt, fromFocus] = panStops[i];
        const [toAt, toFocus] = panStops[i + 1];
        if (progress <= toAt) {
            focus = fromFocus + ((toFocus - fromFocus) * smoothStep((progress - fromAt) / (toAt - fromAt)));
            break;
        }
    }
    panRoomCanvas(focus, smoothStep((progress - .82) / .14));

    setAssemblyLayer(roomSofaLayer, sofaProgress, -18, 8);
    setAssemblyLayer(roomDiningLayer, diningProgress, 18, 7);

    if (roomFinalLayer) roomFinalLayer.style.opacity = String(finalProgress);
    if (roomAssemblyProgress) roomAssemblyProgress.style.transform = `scaleX(${progress})`;
    if (roomAssemblyCopy) {
        roomAssemblyCopy.style.opacity = String(1 - copyExit);
        roomAssemblyCopy.style.transform = `translate3d(0, ${copyExit * -24}px, 0)`;
    }

    if (roomAssemblyLabel) {
        roomAssemblyLabel.textContent = progress < .28
            ? '01 / The shell'
            : progress < .52
                ? '02 / The living layer'
                : progress < .78
                    ? '03 / Dining and detail'
                    : '04 / The complete room';
    }
}

function updateStudioStories() {
    if (!studioSection || !studioStoryFrames.length) return;

    if (reducedMotionQuery.matches) {
        studioStoryFrames.forEach((frame, index) => {
            frame.style.opacity = index === 0 ? '1' : '0';
            frame.style.transform = 'none';
            frame.style.zIndex = String(studioStoryFrames.length - index);
        });
        setActiveStudioStory(0);
        return;
    }

    const bounds = studioSection.getBoundingClientRect();
    const scrollDistance = Math.max(1, studioSection.offsetHeight - window.innerHeight);
    const progress = clamp(-bounds.top / scrollDistance);
    const position = progress * (studioStoryFrames.length - 1);
    const activeIndex = Math.min(studioStoryFrames.length - 1, Math.max(0, Math.round(position)));

    studioStoryFrames.forEach((frame, index) => {
        const distance = index - position;
        let opacity;
        let translateX;
        let translateY;
        let rotate;
        let scale;

        if (distance < 0) {
            const exit = Math.min(1, Math.abs(distance));
            opacity = 1 - exit;
            translateX = exit * -42;
            translateY = exit * -24;
            rotate = exit * -5;
            scale = 1 - (exit * .035);
        } else {
            const depth = Math.min(2, distance);
            opacity = Math.max(.28, 1 - (depth * .34));
            translateX = depth * 24;
            translateY = depth * 38;
            rotate = depth * 2.4;
            scale = 1 - (depth * .055);
        }

        frame.style.opacity = String(opacity);
        frame.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`;
        frame.style.zIndex = String(20 - Math.round(Math.max(0, distance) * 2) - index);
    });

    setActiveStudioStory(activeIndex);
}

function updateMobileReveals() {
    if (window.innerWidth > 820 || reducedMotionQuery.matches) return;

    revealElements.forEach(element => {
        if (element.classList.contains('is-visible')) return;

        const bounds = element.getBoundingClientRect();
        const isInsideViewport = bounds.top < window.innerHeight * .94 && bounds.bottom > 0;
        if (isInsideViewport) element.classList.add('is-visible');
    });
}

function updateScrollMotion() {
    motionFrame = 0;

    if (scrollProgress) {
        const scrollablePage = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollProgress.style.transform = `scaleY(${clamp(window.scrollY / scrollablePage)})`;
    }

    updateMobileReveals();
    updateRoomAssembly();
    updateStudioStories();

    if (!heroStage || !hero || !heroCopy) return;

    const reducedMotion = reducedMotionQuery.matches;
    const desktopMotionEnabled = window.innerWidth > 820 && !reducedMotion;

    parallaxImages.forEach(image => {
        if (reducedMotion) {
            image.style.setProperty('--parallax-y', '0px');
            return;
        }

        const bounds = image.parentElement.getBoundingClientRect();
        const viewportOffset = (bounds.top + (bounds.height / 2) - (window.innerHeight / 2)) / window.innerHeight;
        const amplitude = desktopMotionEnabled ? 18 : 8;
        image.style.setProperty('--parallax-y', `${clamp(viewportOffset, -1, 1) * -amplitude}px`);
    });

    if (!desktopMotionEnabled) {
        const mobileHeroProgress = reducedMotion
            ? 0
            : clamp(-heroStage.getBoundingClientRect().top / Math.max(1, heroStage.offsetHeight));

        // Phones: the photo drifts slower than the page and pushes in a
        // little, while the headline lifts away as it leaves.
        hero.style.setProperty('--hero-mobile-y', `${mobileHeroProgress * 32}px`);
        hero.style.setProperty('--hero-mobile-zoom', (1 + (mobileHeroProgress * .12)).toFixed(4));
        hero.style.setProperty('--hero-shift', '0px');
        hero.style.setProperty('--hero-translate', '0px');
        hero.style.setProperty('--hero-copy-opacity', String(clamp(1 - (mobileHeroProgress * 1.5))));
        hero.style.setProperty('--hero-copy-y', `${mobileHeroProgress * -56}px`);
        hero.style.setProperty('--hero-brand-opacity', '0');
        hero.style.setProperty('--hero-brand-y', '1.5rem');
        hero.style.setProperty('--hero-shade', '0');
        return;
    }

    const stageBounds = heroStage.getBoundingClientRect();
    const scrollDistance = Math.max(1, heroStage.offsetHeight - window.innerHeight);
    const progress = clamp(-stageBounds.top / scrollDistance);
    const easedProgress = progress * progress * (3 - (2 * progress));
    const copyWidth = heroCopy.getBoundingClientRect().width;
    const brandProgress = clamp((progress - .5) / .36);

    hero.style.setProperty('--hero-shift', `${easedProgress * copyWidth}px`);
    hero.style.setProperty('--hero-translate', `${easedProgress * copyWidth * -1}px`);
    hero.style.setProperty('--hero-copy-opacity', String(clamp(1 - (progress * 1.75))));
    hero.style.setProperty('--hero-copy-y', `${progress * -28}px`);
    hero.style.setProperty('--hero-brand-opacity', String(brandProgress));
    hero.style.setProperty('--hero-brand-y', `${(1 - brandProgress) * 24}px`);
    hero.style.setProperty('--hero-shade', String(brandProgress * .22));
}

function requestMotionUpdate() {
    if (motionFrame) return;
    motionFrame = window.requestAnimationFrame(updateScrollMotion);
}

updateScrollMotion();
window.addEventListener('scroll', requestMotionUpdate, { passive: true });
window.addEventListener('resize', requestMotionUpdate, { passive: true });
reducedMotionQuery.addEventListener?.('change', requestMotionUpdate);

function closeMenu() {
    menuToggle?.setAttribute('aria-expanded', 'false');
    const label = menuToggle?.querySelector('.sr-only');
    if (label) label.textContent = 'Open menu';
    mobileNav?.classList.remove('open');
    document.body.classList.remove('menu-open');
}

menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    const label = menuToggle.querySelector('.sr-only');
    if (label) label.textContent = isOpen ? 'Open menu' : 'Close menu';
    mobileNav?.classList.toggle('open', !isOpen);
    document.body.classList.toggle('menu-open', !isOpen);
});

mobileNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
    });
}, {
    threshold: 0.12,
    rootMargin: '0px 0px -7% 0px'
});

revealElements.forEach(element => revealObserver.observe(element));

// Before/after comparison. Pointer driven so it works the same with a mouse,
// a finger (including iOS, where range inputs only move from the thumb) and the
// keyboard (the visually hidden range input keeps it accessible).
const comparisonLabels = comparison ? [...comparison.querySelectorAll('.comparison-status span')] : [];
const comparisonState = {
    value: 50,
    target: 50,
    width: 0,
    frame: 0,
    introFrame: 0,
    introPlayed: false,
    interacted: false,
    dragging: false,
    pointerId: null,
    startX: 0,
    startY: 0
};

function renderComparison(value) {
    if (!comparison || !afterWrap || !comparisonLine) return;
    afterWrap.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
    comparisonLine.style.transform = `translate3d(${((value / 100) * comparisonState.width).toFixed(2)}px, 0, 0)`;
    const [finishedLabel, constructionLabel] = comparisonLabels;
    if (finishedLabel) finishedLabel.style.opacity = String(clamp((value - 8) / 16));
    if (constructionLabel) constructionLabel.style.opacity = String(clamp((92 - value) / 16));
}

function stepComparison() {
    const state = comparisonState;
    state.frame = 0;
    const difference = state.target - state.value;
    state.value = Math.abs(difference) < .05 ? state.target : state.value + (difference * (state.dragging ? .38 : .2));
    renderComparison(state.value);
    if (state.value !== state.target) state.frame = window.requestAnimationFrame(stepComparison);
}

function setComparisonTarget(value, instant = false) {
    const state = comparisonState;
    state.target = clamp(value, 0, 100);
    if (comparisonRange) {
        comparisonRange.value = String(Math.round(state.target));
        comparisonRange.setAttribute('aria-valuetext', `${Math.round(state.target)}% of the finished room revealed`);
    }

    if (instant || reducedMotionQuery.matches) {
        if (state.frame) window.cancelAnimationFrame(state.frame);
        state.frame = 0;
        state.value = state.target;
        renderComparison(state.value);
        return;
    }

    if (!state.frame) state.frame = window.requestAnimationFrame(stepComparison);
}

function measureComparison() {
    if (!comparison) return;
    comparisonState.width = comparison.clientWidth;
    renderComparison(comparisonState.value);
}

function markComparisonInteracted() {
    const state = comparisonState;
    if (state.introFrame) window.cancelAnimationFrame(state.introFrame);
    state.introFrame = 0;
    if (state.interacted) return;
    state.interacted = true;
    comparison?.classList.add('is-interacted');
}

// One demonstration sweep the first time the comparison is seen, then it rests.
function playComparisonIntro() {
    const state = comparisonState;
    if (state.introPlayed || state.interacted || reducedMotionQuery.matches) return;
    state.introPlayed = true;

    const stops = [50, 76, 26, 50];
    const segment = 950;
    let startTime = 0;
    const tick = timestamp => {
        if (state.interacted) return;
        if (!startTime) startTime = timestamp;
        const elapsed = (timestamp - startTime) / segment;
        const index = Math.min(Math.floor(elapsed), stops.length - 2);
        const progress = Math.min(elapsed - index, 1);
        const eased = progress < .5 ? 4 * progress ** 3 : 1 - ((-2 * progress + 2) ** 3) / 2;
        state.value = state.target = stops[index] + ((stops[index + 1] - stops[index]) * eased);
        renderComparison(state.value);
        state.introFrame = elapsed < stops.length - 1 ? window.requestAnimationFrame(tick) : 0;
    };
    state.introFrame = window.requestAnimationFrame(tick);
}

function comparisonValueAt(clientX) {
    const bounds = comparison.getBoundingClientRect();
    return ((clientX - bounds.left) / bounds.width) * 100;
}

function beginComparisonDrag(event) {
    const state = comparisonState;
    state.dragging = true;
    markComparisonInteracted();
    comparison.classList.add('is-dragging');
    try { comparison.setPointerCapture(event.pointerId); } catch (error) { /* pointer already released */ }
    setComparisonTarget(comparisonValueAt(event.clientX));
}

function endComparisonDrag(event) {
    const state = comparisonState;
    if (event.pointerId !== state.pointerId) return;

    const distance = Math.hypot(event.clientX - state.startX, event.clientY - state.startY);
    if (!state.dragging && event.type === 'pointerup' && distance < 8) {
        // A tap or click glides the divider to that spot.
        markComparisonInteracted();
        setComparisonTarget(comparisonValueAt(event.clientX));
    } else if (state.dragging) {
        // Snap to the edges so a full before or after view is easy to reach.
        if (state.target < 4) setComparisonTarget(0);
        if (state.target > 96) setComparisonTarget(100);
    }

    state.dragging = false;
    state.pointerId = null;
    comparison.classList.remove('is-dragging');
}

if (comparison && comparisonRange && afterWrap && comparisonLine) {
    comparison.addEventListener('pointerdown', event => {
        if (event.button > 0) return;
        const state = comparisonState;
        state.pointerId = event.pointerId;
        state.startX = event.clientX;
        state.startY = event.clientY;

        // A mouse drags straight away. Touch waits for a sideways swipe so a
        // vertical swipe over the photo still scrolls the page.
        if (event.pointerType === 'mouse') {
            event.preventDefault();
            beginComparisonDrag(event);
        }
    });

    comparison.addEventListener('pointermove', event => {
        const state = comparisonState;
        if (event.pointerId !== state.pointerId) return;

        if (!state.dragging) {
            const deltaX = Math.abs(event.clientX - state.startX);
            const deltaY = Math.abs(event.clientY - state.startY);
            if (deltaX < 6 || deltaX < deltaY) return;
            beginComparisonDrag(event);
            return;
        }

        setComparisonTarget(comparisonValueAt(event.clientX));
    });

    comparison.addEventListener('pointerup', endComparisonDrag);
    comparison.addEventListener('pointercancel', endComparisonDrag);
    comparison.addEventListener('dblclick', () => {
        markComparisonInteracted();
        setComparisonTarget(50);
    });

    comparisonRange.addEventListener('input', () => {
        markComparisonInteracted();
        setComparisonTarget(Number(comparisonRange.value));
    });

    if ('ResizeObserver' in window) {
        new ResizeObserver(measureComparison).observe(comparison);
    } else {
        window.addEventListener('resize', measureComparison, { passive: true });
    }

    // Measured from the box on scroll: an IntersectionObserver would see the
    // reveal clip-path (fully clipped until shown) and never report it visible.
    let comparisonCheckQueued = false;
    const checkComparisonVisible = () => {
        comparisonCheckQueued = false;
        const bounds = comparison.getBoundingClientRect();
        const visibleHeight = Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0);
        if (visibleHeight < Math.min(bounds.height, window.innerHeight) * .35) return;
        comparison.classList.add('is-visible');
        window.removeEventListener('scroll', queueComparisonCheck);
        window.removeEventListener('resize', queueComparisonCheck);
        // Wait for the reveal wipe to finish before the demonstration sweep.
        window.setTimeout(playComparisonIntro, 1100);
    };
    const queueComparisonCheck = () => {
        if (comparisonCheckQueued) return;
        comparisonCheckQueued = true;
        window.requestAnimationFrame(checkComparisonVisible);
    };
    window.addEventListener('scroll', queueComparisonCheck, { passive: true });
    window.addEventListener('resize', queueComparisonCheck, { passive: true });
    queueComparisonCheck();

    measureComparison();
    setComparisonTarget(50, true);
}

function projectWithPaths(project) {
    const base = `assets/${project.id}/`;
    const imagePath = path => {
        if (!path) return '';
        if (/^(?:https?:)?\/\//i.test(path) || path.startsWith('/') || path.startsWith('data:')) return path;
        return `${base}${path}`;
    };

    // A 600px copy in small/ (made by scripts/optimize-images.py) lets phones and
    // thumbnails download far less; the browser picks the size it needs.
    const smallImages = new Set(project.smallImages || []);
    const srcsetFor = path => (path && smallImages.has(path)
        ? `${base}small/${path} 600w, ${base}${path} 1200w`
        : '');

    return {
        ...project,
        coverImage: imagePath(project.coverImage),
        coverSrcset: srcsetFor(project.coverImage),
        beforeImage: imagePath(project.beforeImage),
        afterImage: imagePath(project.afterImage),
        gallery: (project.gallery || []).map(item => {
            const source = typeof item === 'string' ? item : (item.src || item.url || '');
            return {
                src: imagePath(source),
                srcset: srcsetFor(source),
                alt: typeof item === 'string' ? '' : (item.alt || ''),
                caption: typeof item === 'string' ? '' : (item.caption || '')
            };
        }).filter(item => item.src)
    };
}

const srcsetAttributes = (srcset, sizes) => (srcset
    ? ` srcset="${escapeHTML(srcset)}" sizes="${escapeHTML(sizes)}"`
    : '');

const archivePageSize = 8; // two full rows of four square tiles
let archiveFilter = 'All';
let archiveVisibleCount = archivePageSize;

function archiveProjects() {
    const projects = window.PRIMA_PROJECTS || [];
    return archiveFilter === 'All'
        ? projects
        : projects.filter(project => project.category === archiveFilter);
}

// "Villa Nova, Novaliches, Quezon City" -> "Novaliches, Quezon City": the area, not the address.
function shortPlace(location) {
    return String(location || '').split(',').map(part => part.trim()).filter(Boolean).slice(-2).join(', ');
}

function archiveProjectMarkup(project, index) {
    const data = projectWithPaths(project);
    const status = project.placeholder ? 'Sample project' : (project.category || 'Project');
    const itemNumber = String(index + 1).padStart(2, '0');

    return `
        <article class="project-index-item" style="--archive-delay: ${(index % archivePageSize) * 55}ms">
            <a class="project-index-image project-open" href="/projects/${escapeHTML(project.id)}/" data-project-id="${escapeHTML(project.id)}" aria-label="View ${escapeHTML(project.title)} project">
                <img src="${escapeHTML(data.coverImage)}"${srcsetAttributes(data.coverSrcset, '(max-width: 820px) 50vw, 30vw')} alt="${escapeHTML(project.title)} cover" loading="lazy" decoding="async">
                <span>${escapeHTML(status)}</span>
                <b aria-hidden="true"><svg class="icon icon-ne" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9"/></svg></b>
            </a>
            <div class="project-index-caption">
                <span>${itemNumber}</span>
                <div>
                    <h4>${escapeHTML(project.title)}</h4>
                    <p title="${escapeHTML(project.location)}">${escapeHTML(shortPlace(project.location))}</p>
                </div>
                <small>${escapeHTML(project.year)}</small>
            </div>
        </article>
    `;
}

function renderProjectArchive() {
    if (!projectIndex) return;

    const filteredProjects = archiveProjects();
    const visibleProjects = filteredProjects.slice(0, archiveVisibleCount);
    projectIndex.innerHTML = visibleProjects.map(archiveProjectMarkup).join('');

    if (projectArchiveCount) {
        const label = filteredProjects.length === 1 ? 'project' : 'projects';
        projectArchiveCount.textContent = `${filteredProjects.length} ${label}`;
    }

    if (projectArchiveMore) {
        const hasMore = visibleProjects.length < filteredProjects.length;
        projectArchiveMore.hidden = !hasMore;
        projectArchiveMore.querySelector('span').textContent = hasMore
            ? `Load ${Math.min(archivePageSize, filteredProjects.length - visibleProjects.length)} more projects`
            : 'All projects shown';
    }

    requestAnimationFrame(() => {
        projectIndex.querySelectorAll('.project-index-item').forEach(item => item.classList.add('is-visible'));
    });
}

// One button per category in use, in this order; unknown categories go last.
const categoryOrder = ['Homes', 'Condos', 'Kitchens', 'Extensions', 'Commercial', 'Hospitality'];

function renderProjectFilters() {
    if (!projectFilters) return;

    const used = [...new Set((window.PRIMA_PROJECTS || []).map(project => project.category).filter(Boolean))];
    const rank = category => {
        const position = categoryOrder.indexOf(category);
        return position === -1 ? categoryOrder.length : position;
    };
    used.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));

    const counts = category => (window.PRIMA_PROJECTS || []).filter(project => project.category === category).length;
    projectFilters.innerHTML = ['All', ...used].map(category => `
        <button type="button" class="${category === archiveFilter ? 'is-active' : ''}" data-project-filter="${escapeHTML(category)}" aria-pressed="${category === archiveFilter}">
            ${escapeHTML(category)}${category === 'All' ? '' : ` <sup>${counts(category)}</sup>`}
        </button>
    `).join('');

    // Filtering is pointless with a single category.
    projectFilters.hidden = used.length < 2;
}

renderProjectFilters();

projectFilters?.addEventListener('click', event => {
    const filterButton = event.target.closest('[data-project-filter]');
    if (!filterButton) return;

    archiveFilter = filterButton.dataset.projectFilter;
    archiveVisibleCount = archivePageSize;
    projectFilters.querySelectorAll('[data-project-filter]').forEach(button => {
        const isActive = button === filterButton;
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
    });
    renderProjectArchive();
});

projectArchiveMore?.addEventListener('click', () => {
    archiveVisibleCount += archivePageSize;
    renderProjectArchive();
});

renderProjectArchive();

function buildProjectDialog(project) {
    const data = projectWithPaths(project);
    const yearLabel = data.placeholder ? 'Preview year' : (data.category === 'In Progress' ? 'Timeline' : 'Completed');
    const facts = (data.highlights || []).map(item => `
        <div class="dialog-fact">
            <span>${escapeHTML(item.label)}</span>
            <span>${escapeHTML(item.value)}</span>
        </div>
    `).join('');

    // cover.svg is the "Photos coming soon" stand-in, so it gets no gallery
    const photos = data.coverImage.endsWith('/cover.svg') ? [] : data.gallery;
    const gallery = photos.map((item, index) => `
        <figure>
            <img src="${escapeHTML(item.src)}"${srcsetAttributes(item.srcset, '(max-width: 820px) 100vw, 50vw')} alt="${escapeHTML(item.alt || `${data.title} project view ${index + 1}`)}" loading="lazy" decoding="async">
        </figure>
    `).join('');

    return `
        <article>
            <div class="dialog-hero">
                <div class="dialog-heading">
                    <h2 id="dialogTitle">${escapeHTML(data.title)}</h2>
                    <p>${escapeHTML(data.summary)}</p>
                </div>
                <figure class="dialog-cover">
                    <img src="${escapeHTML(data.coverImage)}"${srcsetAttributes(data.coverSrcset, '(max-width: 820px) 100vw, 60vw')} alt="${escapeHTML(data.title)}">
                </figure>
            </div>
            <div class="dialog-details">
                <p class="dialog-description">${escapeHTML(data.description)}</p>
                <div class="dialog-facts">
                    <div class="dialog-fact"><span>Location</span><span>${escapeHTML(data.location)}</span></div>
                    ${data.year ? `<div class="dialog-fact"><span>${yearLabel}</span><span>${escapeHTML(data.year)}</span></div>` : ''}
                    ${facts}
                </div>
            </div>
            <div class="dialog-gallery">${gallery}</div>
            <div class="dialog-cta">
                <a class="text-link muted dialog-full" href="/projects/${escapeHTML(data.id)}/">View the full project page <span aria-hidden="true"><svg class="icon icon-ne" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9"/></svg></span></a>
                <p>Have a space in mind?</p>
                <a class="text-link" href="/start-a-project/" data-dialog-inquire>Start a conversation <span aria-hidden="true"><svg class="icon icon-ne" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9"/></svg></span></a>
            </div>
        </article>
    `;
}

// While a project is open, the address shows ?project=<id> so it can be
// shared or bookmarked, and Back closes it. The project also has its own
// full page at /projects/<id>/ (built by scripts/pages.mjs); the cards link
// there so Google finds them and ctrl/cmd-click opens it in a new tab.
let projectInHistory = false;  // the address currently shows ?project=
let projectPushed = false;      // ...on an entry we added, so Back undoes it

function projectAddress(projectId) {
    const url = new URL(window.location.href);
    if (projectId) url.searchParams.set('project', projectId);
    else url.searchParams.delete('project');
    return `${url.pathname}${url.search}${url.hash}`;
}

function openProject(projectId, { fromHistory = false } = {}) {
    const rawProjects = window.PRIMA_PROJECTS || [];
    const project = rawProjects.find(item => item.id === projectId);
    if (!project || !projectDialog || !dialogContent) return false;

    dialogContent.innerHTML = buildProjectDialog(project);
    if (!projectDialog.open) projectDialog.showModal();
    document.body.classList.add('dialog-open');
    requestAnimationFrame(() => projectDialog.scrollTo(0, 0));

    if (!fromHistory) {
        if (projectInHistory) {
            history.replaceState({ primaProject: projectId }, '', projectAddress(projectId));
        } else {
            history.pushState({ primaProject: projectId }, '', projectAddress(projectId));
            projectPushed = true;
        }
        projectInHistory = true;
    }
    return true;
}

document.addEventListener('click', event => {
    const projectLink = event.target.closest('.project-open');
    if (!projectLink) return;
    // let ctrl/cmd/shift/middle clicks open the full page as a normal link
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (openProject(projectLink.dataset.projectId)) event.preventDefault();
});

dialogClose?.addEventListener('click', () => projectDialog?.close());

projectDialog?.addEventListener('click', event => {
    if (event.target === projectDialog) projectDialog.close();
});

projectDialog?.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    if (projectInHistory) {
        projectInHistory = false;
        if (projectPushed && history.state?.primaProject) {
            projectPushed = false;
            history.back();
        } else {
            projectPushed = false;
            history.replaceState(null, '', projectAddress(null));
        }
    }
});

window.addEventListener('popstate', event => {
    const projectId = event.state?.primaProject;
    if (projectId) {
        projectInHistory = true;
        projectPushed = true;
        openProject(projectId, { fromHistory: true });
    } else if (projectDialog?.open) {
        projectInHistory = false;
        projectPushed = false;
        projectDialog.close();
    }
});

// Arriving with ?project=<id> opens that project straight away
{
    const linked = new URLSearchParams(window.location.search).get('project');
    if (linked && openProject(linked, { fromHistory: true })) {
        history.replaceState({ primaProject: linked }, '', projectAddress(linked));
        projectInHistory = true;
    }
}

document.getElementById('year').textContent = new Date().getFullYear();

// ── Testimonials ───────────────────────────────────────────────────────────
// Cards come from assets/testimonials.js. An entry without a quote shows as a
// "coming soon" placeholder, so nothing invented ever reads as a real review.
const testimonialSection = document.getElementById('testimonials');
const testimonialTrack = document.getElementById('testimonialTrack');
const testimonialCount = document.getElementById('testimonialCount');
const testimonialPrev = document.getElementById('testimonialPrev');
const testimonialNext = document.getElementById('testimonialNext');
let testimonialCards = [];
let activeTestimonial = 0;

function renderTestimonials() {
    const items = window.PRIMA_TESTIMONIALS || [];
    if (!testimonialTrack || !items.length) {
        if (testimonialSection) testimonialSection.hidden = true;
        return;
    }

    testimonialTrack.innerHTML = items.map((item, index) => {
        const pending = !String(item.quote || '').trim();
        const name = pending ? item.project : (item.client || item.project);
        const detail = pending || !item.client ? item.detail : `${item.project} · ${item.detail}`;
        const translation = !pending && item.translation
            ? `<p class="testimonial-translation">${escapeHTML(item.translation)}</p>`
            : '';
        const proof = !pending && item.image
            ? `<button type="button" class="testimonial-proof" data-testimonial-proof="${index}">See the original message <span aria-hidden="true"><svg class="icon icon-ne" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9"/></svg></span></button>`
            : '';

        return `
            <figure class="testimonial-card${pending ? ' is-pending' : ''}">
                <span class="testimonial-mark" aria-hidden="true">“</span>
                <blockquote>${pending ? 'A few words from this client are on their way.' : escapeHTML(item.quote)}</blockquote>
                ${translation}
                <figcaption>
                    <strong>${escapeHTML(name)}</strong>
                    <span>${escapeHTML(detail || '')}</span>
                    ${pending ? '<em>Testimonial coming soon</em>' : proof}
                </figcaption>
            </figure>
        `;
    }).join('');

    testimonialCards = [...testimonialTrack.querySelectorAll('.testimonial-card')];
    updateActiveTestimonial();
}

function updateActiveTestimonial() {
    if (!testimonialTrack || !testimonialCards.length) return;

    const start = parseFloat(getComputedStyle(testimonialTrack).paddingLeft) || 0;
    const atEnd = testimonialTrack.scrollLeft >= testimonialTrack.scrollWidth - testimonialTrack.clientWidth - 2;
    let nearest = 0;
    let nearestDistance = Infinity;

    testimonialCards.forEach((card, index) => {
        const distance = Math.abs(card.offsetLeft - start - testimonialTrack.scrollLeft);
        if (distance < nearestDistance) {
            nearest = index;
            nearestDistance = distance;
        }
    });

    // The last cards may never reach the start edge, so the end of the track counts as the last card.
    activeTestimonial = atEnd ? testimonialCards.length - 1 : nearest;
    testimonialCards.forEach((card, index) => card.classList.toggle('is-active', index === activeTestimonial));

    const pad = value => String(value).padStart(2, '0');
    if (testimonialCount) testimonialCount.textContent = `${pad(activeTestimonial + 1)} / ${pad(testimonialCards.length)}`;
    if (testimonialPrev) testimonialPrev.disabled = activeTestimonial === 0;
    if (testimonialNext) testimonialNext.disabled = activeTestimonial === testimonialCards.length - 1;
}

// Where each card sits when it is snapped to the start of the track.
function testimonialStops() {
    const start = parseFloat(getComputedStyle(testimonialTrack).paddingLeft) || 0;
    const max = testimonialTrack.scrollWidth - testimonialTrack.clientWidth;
    return testimonialCards.map(card => clamp(card.offsetLeft - start, 0, max));
}

// Glide the track to a position on a critically damped spring, carrying the
// speed of a flick so the motion continues instead of restarting.
let testimonialGlide = 0;
function glideTestimonials(target, velocity = 0) {
    if (!testimonialTrack) return;
    cancelAnimationFrame(testimonialGlide);
    const max = testimonialTrack.scrollWidth - testimonialTrack.clientWidth;
    const to = clamp(target, 0, max);
    if (reducedMotionQuery.matches) {
        testimonialTrack.scrollLeft = to;
        testimonialTrack.classList.remove('is-gliding');
        return;
    }
    testimonialTrack.classList.add('is-gliding');
    const stiffness = .011;
    let offset = testimonialTrack.scrollLeft - to;
    let speed = velocity;
    let last = performance.now();
    const step = now => {
        const dt = Math.min(32, now - last);
        last = now;
        speed += (-2 * stiffness * speed - stiffness * stiffness * offset) * dt;
        offset += speed * dt;
        testimonialTrack.scrollLeft = to + offset;
        if (Math.abs(offset) < .5 && Math.abs(speed) < .02) {
            testimonialTrack.scrollLeft = to;
            testimonialTrack.classList.remove('is-gliding');
            testimonialGlide = 0;
            return;
        }
        testimonialGlide = requestAnimationFrame(step);
    };
    testimonialGlide = requestAnimationFrame(step);
}

function stopTestimonialGlide() {
    cancelAnimationFrame(testimonialGlide);
    testimonialGlide = 0;
    testimonialTrack?.classList.remove('is-gliding');
}

function showTestimonial(index) {
    if (!testimonialTrack || !testimonialCards.length) return;
    glideTestimonials(testimonialStops()[clamp(index, 0, testimonialCards.length - 1)]);
}

renderTestimonials();

let testimonialFrame = 0;
testimonialTrack?.addEventListener('scroll', () => {
    if (testimonialFrame) return;
    testimonialFrame = requestAnimationFrame(() => {
        testimonialFrame = 0;
        updateActiveTestimonial();
    });
}, { passive: true });
window.addEventListener('resize', updateActiveTestimonial, { passive: true });

testimonialPrev?.addEventListener('click', () => showTestimonial(activeTestimonial - 1));
testimonialNext?.addEventListener('click', () => showTestimonial(activeTestimonial + 1));

testimonialTrack?.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showTestimonial(activeTestimonial - 1);
    }
    if (event.key === 'ArrowRight') {
        event.preventDefault();
        showTestimonial(activeTestimonial + 1);
    }
});

// Drag to scroll with a mouse; touch already scrolls natively. The drag
// follows the pointer, stretches a little past either end, and on release
// glides to the card the flick was heading for.
let testimonialDrag = null;
testimonialTrack?.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    stopTestimonialGlide();
    testimonialDrag = {
        x: event.clientX,
        left: testimonialTrack.scrollLeft,
        moved: false,
        samples: [{ t: performance.now(), left: testimonialTrack.scrollLeft }]
    };
});
testimonialTrack?.addEventListener('wheel', stopTestimonialGlide, { passive: true });
window.addEventListener('pointermove', event => {
    if (!testimonialDrag || !testimonialTrack) return;
    const delta = event.clientX - testimonialDrag.x;
    if (!testimonialDrag.moved && Math.abs(delta) < 4) return;
    testimonialDrag.moved = true;
    testimonialTrack.classList.add('is-dragging');
    const max = testimonialTrack.scrollWidth - testimonialTrack.clientWidth;
    const wanted = testimonialDrag.left - delta;
    const left = clamp(wanted, 0, max);
    testimonialTrack.scrollLeft = left;
    // Past an end, the cards stretch with resistance instead of stopping dead
    const over = wanted - left;
    testimonialDrag.pull = -Math.sign(over) * Math.min(80, Math.abs(over) * .35);
    testimonialTrack.style.setProperty('--pull', `${testimonialDrag.pull.toFixed(1)}px`);
    const now = performance.now();
    testimonialDrag.samples.push({ t: now, left: wanted });
    testimonialDrag.samples = testimonialDrag.samples.filter(sample => now - sample.t < 100);
});
window.addEventListener('pointerup', () => {
    if (!testimonialDrag || !testimonialTrack) return;
    const { moved, samples, pull = 0 } = testimonialDrag;
    testimonialDrag = null;
    testimonialTrack.style.setProperty('--pull', '0px');
    if (pull && !reducedMotionQuery.matches) {
        // Ease the stretched cards back into line
        testimonialCards.forEach(card => card.animate(
            [{ translate: `${pull}px 0` }, { translate: '0px 0' }],
            { duration: 650, easing: 'cubic-bezier(.16, 1, .3, 1)' }
        ));
    }
    if (!moved) return;
    // A drag that ends on a button should not also press it.
    testimonialDragEnded = true;
    setTimeout(() => { testimonialDragEnded = false; }, 0);

    // Speed over the last moments of the drag, in pixels per millisecond
    const first = samples[0];
    const latest = samples[samples.length - 1];
    const elapsed = Math.max(1, latest.t - first.t);
    const velocity = clamp((latest.left - first.left) / elapsed, -4, 4);

    // Aim where the flick would coast to, then take the nearest card there,
    // never skipping more than two cards from where the drag ended
    const stops = testimonialStops();
    const here = testimonialTrack.scrollLeft;
    const projected = here + velocity * 260;
    const nearestTo = value => stops.reduce((best, stop, index) => (Math.abs(stop - value) < Math.abs(stops[best] - value) ? index : best), 0);
    const from = nearestTo(here);
    const target = clamp(nearestTo(projected), from - 2, from + 2);
    testimonialTrack.classList.remove('is-dragging');
    glideTestimonials(stops[target], velocity);
});

// "See the original message" opens the client's chat screenshot in a small viewer.
let testimonialDragEnded = false;
const proofDialog = document.getElementById('proofDialog');
const proofImage = document.getElementById('proofImage');
const proofCaption = document.getElementById('proofCaption');

testimonialTrack?.addEventListener('click', event => {
    const button = event.target.closest('[data-testimonial-proof]');
    if (!button || testimonialDragEnded || !proofDialog || !proofImage) return;
    const item = (window.PRIMA_TESTIMONIALS || [])[Number(button.dataset.testimonialProof)];
    if (!item?.image) return;

    proofImage.src = item.image;
    proofImage.alt = item.imageAlt || `Original message from the ${item.project} client`;
    if (proofCaption) proofCaption.textContent = [item.project, item.detail].filter(Boolean).join(' · ');
    proofDialog.showModal();
    document.body.classList.add('dialog-open');
});

proofDialog?.addEventListener('click', event => {
    if (event.target === proofDialog || event.target.closest('[data-proof-close]')) proofDialog.close();
});

proofDialog?.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
});

// Hide the floating "Message us" button while the inquiry section is on screen,
// where it would cover the form's buttons and repeats the chat links there.
const inquirySection = document.getElementById('inquire');
if (inquirySection && socialFloat) {
    new IntersectionObserver(([entry]) => {
        socialFloat.classList.toggle('is-tucked', entry.isIntersecting);
    }, { threshold: 0.05 }).observe(inquirySection);
}
