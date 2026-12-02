/**
 * Start-a-project page: header menu plus the client inquiry form.
 * The questions come from /assets/inquiry-form.js (window.PRIMA_INQUIRY_FORM);
 * answers are posted to the studio's Google Form, with email and Messenger as
 * fallbacks.
 */
(() => {
    'use strict';

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const escapeHTML = (value = '') => String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');

    /* ---------- Header ---------- */
    const siteHeader = document.getElementById('siteHeader');
    const menuToggle = document.getElementById('menuToggle');
    const mobileNav = document.getElementById('mobileNav');
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());

    const updateHeader = () => siteHeader?.classList.toggle('scrolled', window.scrollY > 24);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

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

    /* ---------- Inquiry form ---------- */
    const config = window.PRIMA_INQUIRY_FORM;
    const form = document.getElementById('inquiryForm');
    if (!config || !form) return;

    const OTHER = '__other__';
    const DRAFT_KEY = 'prima-inquiry-draft';
    const stepsHost = document.getElementById('inquirySteps');
    const progress = document.getElementById('inquiryProgress');
    const bar = document.getElementById('inquiryBar');
    const status = document.getElementById('inquiryStatus');
    const nav = document.getElementById('inquiryNav');
    const back = document.getElementById('inquiryBack');
    const next = document.getElementById('inquiryNext');
    const hint = form.querySelector('.brief-hint');
    const reset = document.getElementById('inquiryReset');

    const questions = config.steps.flatMap((step, stepIndex) => step.questions.map(question => ({ ...question, step: stepIndex })));
    const byId = Object.fromEntries(questions.map(question => [question.id, question]));
    const stepNames = [...config.steps.map(step => step.name), 'Review'];
    const reviewIndex = config.steps.length;
    let panels = [];
    let current = 0;
    let reached = 0;

    const pad = number => String(number).padStart(2, '0');
    const todayISO = () => {
        const now = new Date();
        return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    };
    const emailOk = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const phoneOk = value => value.replace(/\D/g, '').length >= 7;

    function formatDate(iso) {
        if (!iso) return '';
        const [y, m, d] = iso.split('-').map(Number);
        return new Date(y, m - 1, d).toLocaleDateString('en-PH', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    }

    function formatTime(value) {
        if (!value) return '';
        const [h, m] = value.split(':').map(Number);
        const suffix = h >= 12 ? 'PM' : 'AM';
        return `${((h + 11) % 12) + 1}:${pad(m)} ${suffix}`;
    }

    /* ----- Rendering ----- */
    function optionalTag(question) {
        return question.required ? '' : ' <small>Optional</small>';
    }

    function helpText(question) {
        return question.help ? `<small class="start-help">${escapeHTML(question.help)}</small>` : '';
    }

    function inputField(question) {
        const type = { text: 'text', email: 'email', tel: 'tel', date: 'date', time: 'time', datetext: 'date', timetext: 'time' }[question.type];
        const attrs = [
            `type="${type}"`,
            `name="${question.id}"`,
            `id="q-${question.id}"`,
            question.autocomplete ? `autocomplete="${question.autocomplete}"` : '',
            question.placeholder ? `placeholder="${escapeHTML(question.placeholder)}"` : '',
            question.list ? `list="${question.list}"` : '',
            question.type === 'tel' ? 'inputmode="tel"' : '',
            question.future ? `min="${todayISO()}" data-future` : '',
            question.required ? 'aria-required="true"' : ''
        ].filter(Boolean).join(' ');
        return `
            <label class="brief-field" for="q-${question.id}">
                <span>${escapeHTML(question.label)}${optionalTag(question)}</span>
                <input ${attrs}>
                ${helpText(question)}
            </label>`;
    }

    function textareaField(question) {
        const max = question.maxlength || 1000;
        return `
            <label class="brief-field" for="q-${question.id}">
                <span>${escapeHTML(question.label)} <small data-count="${question.id}">0 / ${max}</small></span>
                <textarea id="q-${question.id}" name="${question.id}" rows="3" maxlength="${max}" placeholder="${escapeHTML(question.placeholder || '')}"></textarea>
                ${helpText(question)}
            </label>`;
    }

    function areaField(question) {
        return `
            <div class="brief-field start-area">
                <span id="label-${question.id}">${escapeHTML(question.label)}</span>
                <div class="start-area-input">
                    <input type="number" name="${question.id}" id="q-${question.id}" min="1" max="100000" step="1" inputmode="numeric" placeholder="120" aria-labelledby="label-${question.id}">
                    <em>sqm</em>
                </div>
                <label class="brief-check"><input type="checkbox" name="${question.id}__unknown" value="yes"> I’m not sure yet</label>
            </div>`;
    }

    function choiceField(question) {
        const multiple = question.type === 'checks';
        const inputType = multiple ? 'checkbox' : 'radio';
        const chips = question.options.map((option, index) => {
            const value = option.type === 'other' ? OTHER : option.value;
            const label = option.label || option.value;
            return `<label><input type="${inputType}" name="${question.id}" value="${escapeHTML(value)}" data-index="${index}"><span>${escapeHTML(label)}</span></label>`;
        }).join('');
        const extras = question.options.map(option => {
            if (option.type === 'other') {
                return `<label class="brief-field start-extra" data-extra-for="${question.id}" data-extra-value="${OTHER}" hidden>
                    <span>Tell us more</span>
                    <input type="text" name="${question.id}__other" placeholder="Please specify">
                </label>`;
            }
            if (option.detail) {
                return `<label class="brief-field start-extra" data-extra-for="${question.id}" data-extra-value="${escapeHTML(option.value)}" hidden>
                    <span>${escapeHTML(option.detail)}</span>
                    <input type="text" name="${question.id}__detail" placeholder="Please specify">
                </label>`;
            }
            return '';
        }).join('');
        return `
            <div class="brief-field" role="${multiple ? 'group' : 'radiogroup'}" aria-labelledby="label-${question.id}">
                <span id="label-${question.id}">${escapeHTML(question.label)}${optionalTag(question)}</span>
                ${helpText(question)}
                <div class="brief-chips">${chips}</div>
            </div>
            ${extras}`;
    }

    function cardsField(question) {
        const cards = question.options.map(option => `
            <label class="brief-scope-item">
                <input type="radio" name="${question.id}" value="${escapeHTML(option.value)}">
                <span>
                    <b>${escapeHTML(option.tag || '')}</b>
                    <strong>${escapeHTML(option.label || option.value)}</strong>
                    ${option.small ? `<small>${escapeHTML(option.small)}</small>` : ''}
                </span>
            </label>`).join('');
        return `
            <div class="brief-field" role="radiogroup" aria-labelledby="label-${question.id}">
                <span id="label-${question.id}">${escapeHTML(question.label)}${optionalTag(question)}</span>
                ${helpText(question)}
                <div class="brief-scope start-cards">${cards}</div>
                ${question.note ? `<p class="start-note">${escapeHTML(question.note)}</p>` : ''}
            </div>`;
    }

    function renderQuestion(question) {
        const body = {
            text: inputField, email: inputField, tel: inputField, date: inputField, time: inputField,
            datetext: inputField, timetext: inputField, textarea: textareaField, area: areaField,
            chips: choiceField, checks: choiceField, cards: cardsField
        }[question.type](question);
        const showIf = question.showIf ? ` data-show-if="${question.showIf.id}"` : '';
        return `<div class="start-q${question.half ? ' is-half' : ''}" data-q="${question.id}"${showIf}>${body}</div>`;
    }

    function renderStep(step, index) {
        // Consecutive half-width questions share a row.
        let html = '';
        let row = [];
        const flush = () => {
            if (row.length) html += `<div class="brief-pair start-pair">${row.join('')}</div>`;
            row = [];
        };
        step.questions.forEach(question => {
            if (question.half) {
                row.push(renderQuestion(question));
                if (row.length === 2) flush();
            } else {
                flush();
                html += renderQuestion(question);
            }
        });
        flush();
        return `
            <fieldset class="brief-step" data-step="${index}" hidden>
                <legend class="brief-q" tabindex="-1">${escapeHTML(step.title)}</legend>
                ${step.intro ? `<p class="brief-sub">${escapeHTML(step.intro)}</p>` : ''}
                ${html}
                <p class="brief-error" aria-live="polite"></p>
            </fieldset>`;
    }

    function render() {
        progress.innerHTML = stepNames.map((name, index) => `
            <li><button type="button" data-goto="${index}"><span>${pad(index + 1)}</span>${escapeHTML(name)}</button></li>`).join('');
        progress.style.setProperty('--steps', String(stepNames.length));

        stepsHost.innerHTML = config.steps.map(renderStep).join('') + `
            <section class="brief-step brief-review" data-step="${reviewIndex}" hidden aria-label="Review your answers">
                <h3 class="brief-q" tabindex="-1">Here’s your project.</h3>
                <p class="brief-sub">Check your answers, then send them to the Prima team.</p>
                <div class="start-review" id="inquiryReview"></div>
                <label class="brief-check start-consent">
                    <input type="checkbox" name="privacyConsent" value="yes" id="inquiryConsent">
                    <span>I agree to Prima Construk using these details to reply to my inquiry and plan my project, as described in the <a href="/privacy/" target="_blank" rel="noopener">privacy notice</a>.</span>
                </label>
                <div class="brief-send">
                    <button type="button" class="brief-submit" data-send="google"><span>Send to Prima</span> <b aria-hidden="true"><svg class="icon icon-ne" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9"/></svg></b></button>
                    <p>Or send it yourself:
                        <button type="button" class="start-link" data-send="email">by email</button> ·
                        <button type="button" class="start-link" data-send="messenger">on Messenger</button>
                    </p>
                </div>
                <p class="brief-error" aria-live="polite"></p>
            </section>
            <div class="brief-done" id="inquiryDone" hidden tabindex="-1">
                <svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>
                <h3 id="inquiryDoneTitle">Thank you.</h3>
                <p id="inquiryDoneText">Your inquiry is with the Prima team.</p>
                <p class="start-done-files">Have plans, photos or a quotation? Send them on
                    <a href="${escapeHTML(config.messenger)}" target="_blank" rel="noopener noreferrer">Messenger</a> or to
                    <a href="mailto:${escapeHTML(config.email)}">${escapeHTML(config.email)}</a>.</p>
                <button type="button" class="text-link" id="inquiryRestart">Start a new inquiry <span aria-hidden="true">↺</span></button>
            </div>`;

        panels = [...stepsHost.querySelectorAll('.brief-step')];
    }

    /* ----- Reading answers ----- */
    const inputsNamed = name => [...form.querySelectorAll(`[name="${CSS.escape(name)}"]`)];
    const valueOf = name => String(form.elements[name]?.value ?? '').trim();

    // Returns { values, display, other, detail } for a question; values is empty when unanswered.
    function answer(question) {
        const id = question.id;
        switch (question.type) {
            case 'area': {
                if (form.elements[`${id}__unknown`]?.checked) return { values: ['Not sure yet'], display: 'Not sure yet' };
                const number = valueOf(id);
                return number ? { values: [`${number} sqm`], display: `${number} sqm` } : { values: [] };
            }
            case 'chips':
            case 'cards':
            case 'checks': {
                const picked = inputsNamed(id).filter(input => input.checked).map(input => input.value);
                const other = picked.includes(OTHER) ? valueOf(`${id}__other`) : '';
                const detail = valueOf(`${id}__detail`);
                const labels = picked.map(value => {
                    if (value === OTHER) return other ? `Other: ${other}` : 'Other';
                    const option = question.options.find(item => item.value === value);
                    const label = option?.label || value;
                    return option?.detail && detail ? `${label}: ${detail}` : label;
                });
                return { values: picked, display: labels.join(', '), other, detail };
            }
            case 'date': {
                const value = valueOf(id);
                return value ? { values: [value], display: formatDate(value) } : { values: [] };
            }
            case 'time': {
                const value = valueOf(id);
                return value ? { values: [value], display: formatTime(value) } : { values: [] };
            }
            case 'datetext': {
                const value = valueOf(id);
                return value ? { values: [formatDate(value)], display: formatDate(value) } : { values: [] };
            }
            case 'timetext': {
                const value = valueOf(id);
                return value ? { values: [formatTime(value)], display: formatTime(value) } : { values: [] };
            }
            default: {
                const value = valueOf(id);
                return value ? { values: [value], display: value } : { values: [] };
            }
        }
    }

    function isShown(question) {
        const rule = question.showIf;
        if (!rule) return true;
        const source = byId[rule.id];
        if (!source || !isShown(source)) return false;
        const { values } = answer(source);
        if (rule.has) return values.length > 0;
        return values.includes(rule.equals);
    }

    function updateVisibility() {
        questions.forEach(question => {
            const wrapper = stepsHost.querySelector(`[data-q="${question.id}"]`);
            if (wrapper && question.showIf) wrapper.hidden = !isShown(question);
        });
        stepsHost.querySelectorAll('[data-extra-for]').forEach(extra => {
            const picked = inputsNamed(extra.dataset.extraFor).filter(input => input.checked).map(input => input.value);
            extra.hidden = !picked.includes(extra.dataset.extraValue);
        });
        stepsHost.querySelectorAll('.start-pair').forEach(pair => {
            pair.hidden = [...pair.children].every(child => child.hidden);
        });
        stepsHost.querySelectorAll('[data-count]').forEach(counter => {
            const field = form.elements[counter.dataset.count];
            if (field) counter.textContent = `${field.value.length} / ${field.maxLength}`;
        });
        const area = questions.find(question => question.type === 'area');
        if (area) {
            const number = form.elements[area.id];
            if (number) number.disabled = Boolean(form.elements[`${area.id}__unknown`]?.checked);
        }
    }

    /* ----- Validation ----- */
    function problem(stepIndex) {
        for (const question of config.steps[stepIndex]?.questions || []) {
            if (!isShown(question)) continue;
            const result = answer(question);
            const empty = result.values.length === 0;
            if (question.required && empty) {
                const choose = ['chips', 'cards'].includes(question.type) ? 'Choose an answer for' : question.type === 'checks' ? 'Choose at least one for' : 'Please fill in';
                return [`${choose} “${question.label}”.`, question.id];
            }
            if (empty) continue;
            if (question.type === 'email' && !emailOk(result.values[0])) return ['That email address looks incomplete.', question.id];
            if (question.type === 'tel' && !phoneOk(result.values[0])) return ['That contact number looks incomplete.', question.id];
            if (question.max && result.values.length > question.max) return [`Pick up to ${question.max} for “${question.label}”.`, question.id];
            if (result.values.includes(OTHER) && !result.other) return ['Tell us a little more about “Other”.', `${question.id}__other`];
            if (question.future && ['date', 'datetext'].includes(question.type) && valueOf(question.id) < todayISO()) {
                return [`“${question.label}” is in the past. Please pick a future date.`, question.id];
            }
            if (question.type === 'area' && !form.elements[`${question.id}__unknown`]?.checked && Number(valueOf(question.id)) <= 0) {
                return ['Enter the floor area in square metres, or tick “not sure”.', question.id];
            }
        }
        return null;
    }

    function showProblem(stepIndex, [message, name]) {
        const panel = panels[stepIndex];
        const error = panel.querySelector('.brief-error');
        if (error) error.textContent = message;
        panel.classList.add('has-error');
        panel.classList.remove('is-shaking');
        void panel.offsetWidth;
        panel.classList.add('is-shaking');
        const target = form.elements[name];
        const element = target instanceof RadioNodeList ? target[0] : target;
        element?.focus({ preventScroll: true });
        element?.closest('.start-q, .start-extra')?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
    }

    function clearProblem(stepIndex) {
        const panel = panels[stepIndex];
        if (!panel) return;
        panel.classList.remove('has-error', 'is-shaking');
        const error = panel.querySelector('.brief-error');
        if (error) error.textContent = '';
    }

    /* ----- Navigation ----- */
    function keepInView() {
        const top = form.getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * .45) {
            form.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
        }
    }

    function showStep(index, { focus = true } = {}) {
        const direction = index >= current ? 'forward' : 'back';
        current = index;
        reached = Math.max(reached, index);

        panels.forEach((panel, panelIndex) => {
            const active = panelIndex === index;
            panel.hidden = !active;
            panel.classList.remove('is-entering-forward', 'is-entering-back');
            if (active) {
                void panel.offsetWidth;
                panel.classList.add(`is-entering-${direction}`);
            }
        });

        [...progress.children].forEach((item, itemIndex) => {
            const button = item.querySelector('button');
            item.classList.toggle('is-current', itemIndex === index);
            item.classList.toggle('is-done', itemIndex !== index && itemIndex < reviewIndex && itemIndex <= reached && !problem(itemIndex));
            button.disabled = itemIndex > reached;
            if (itemIndex === index) button.setAttribute('aria-current', 'step');
            else button.removeAttribute('aria-current');
        });

        if (bar) bar.style.transform = `scaleX(${(index + 1) / stepNames.length})`;
        back.style.visibility = index === 0 ? 'hidden' : 'visible';
        next.hidden = index === reviewIndex;
        if (hint) hint.hidden = index === reviewIndex;
        next.querySelector('span').textContent = index === reviewIndex - 1 ? 'Review my answers' : 'Continue';
        reset.hidden = reached === 0 && !hasAnswers();
        if (index === reviewIndex) buildReview();
        if (status) status.textContent = `Step ${index + 1} of ${stepNames.length}: ${stepNames[index]}`;

        if (focus) {
            panels[index].querySelector('.brief-q')?.focus({ preventScroll: true });
            keepInView();
        }
        saveDraft();
    }

    function advance() {
        const issue = problem(current);
        if (issue) {
            showProblem(current, issue);
            return;
        }
        if (current < reviewIndex) showStep(current + 1);
    }

    function goTo(target) {
        if (target > reached) return;
        for (let step = current; step < target; step += 1) {
            const issue = problem(step);
            if (issue) {
                showStep(step);
                showProblem(step, issue);
                return;
            }
        }
        showStep(target);
    }

    /* ----- Review and sending ----- */
    function reviewRows() {
        return questions.filter(isShown).map(question => {
            const { display } = answer(question);
            return { question, display: display || '' };
        }).filter(row => row.display);
    }

    function buildReview() {
        const host = document.getElementById('inquiryReview');
        const rows = reviewRows();
        host.innerHTML = config.steps.map((step, stepIndex) => {
            const stepRows = rows.filter(row => row.question.step === stepIndex);
            if (!stepRows.length) return '';
            return `
                <div class="start-review-group">
                    <div class="start-review-head">
                        <h4>${escapeHTML(step.name)}</h4>
                        <button type="button" data-goto="${stepIndex}" aria-label="Edit ${escapeHTML(step.name.toLowerCase())}">Edit</button>
                    </div>
                    <dl class="brief-summary">
                        ${stepRows.map(row => `<div><dt>${escapeHTML(row.question.label)}</dt><dd>${escapeHTML(row.display)}</dd></div>`).join('')}
                    </dl>
                </div>`;
        }).join('');
    }

    function inquiryText() {
        return [
            'New project inquiry from the Prima Construk website',
            '',
            ...reviewRows().map(row => `${row.question.label}: ${row.display}`)
        ].join('\n');
    }

    // The Google Form the answers go to: the private test copy until launch.
    const target = config.targets?.[config.target] || null;
    const entryFor = question => (config.target === 'live' ? question.entry : target?.entries?.[question.id]);

    function googlePayload() {
        const params = new URLSearchParams();
        const extraNotes = [];

        questions.forEach(question => {
            const entry = entryFor(question);
            if (!entry) return;
            const key = `entry.${entry}`;
            const shown = isShown(question);
            const result = shown ? answer(question) : { values: [] };

            if (result.detail) extraNotes.push(`${question.label}: ${result.detail}`);

            if (!result.values.length) {
                if (question.fallback) params.append(key, question.fallback);
                return;
            }

            switch (question.type) {
                case 'date': {
                    const [y, m, d] = result.values[0].split('-');
                    params.append(`${key}_year`, y);
                    params.append(`${key}_month`, String(Number(m)));
                    params.append(`${key}_day`, String(Number(d)));
                    break;
                }
                case 'time': {
                    const [h, m] = result.values[0].split(':');
                    params.append(`${key}_hour`, h);
                    params.append(`${key}_minute`, m);
                    break;
                }
                case 'chips':
                case 'cards':
                case 'checks': {
                    if (question.joinAsText) {
                        params.append(key, result.values.join(', '));
                        break;
                    }
                    result.values.forEach(value => {
                        if (value === OTHER) {
                            params.append(key, '__other_option__');
                            params.append(`${key}.other_option_response`, result.other);
                        } else {
                            params.append(key, value);
                        }
                    });
                    break;
                }
                default:
                    params.append(key, result.values[0]);
            }
        });

        // Details typed for options the Google Form has no text box for go into the notes.
        if (extraNotes.length) {
            const key = `entry.${entryFor(byId.notes)}`;
            const existing = params.get(key);
            params.set(key, [existing, ...extraNotes].filter(Boolean).join('\n'));
        }

        params.append('pageHistory', target.pageHistory);
        params.append('fvv', '1');
        return params;
    }

    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            return false;
        }
    }

    function finish(mode, copied = false) {
        const firstName = valueOf('name').split(/\s+/)[0];
        panels.forEach(panel => { panel.hidden = true; });
        nav.hidden = true;
        reset.hidden = true;
        [...progress.children].forEach(item => {
            item.classList.remove('is-current');
            item.classList.add('is-done');
            item.querySelector('button').disabled = true;
        });
        if (bar) bar.style.transform = 'scaleX(1)';

        const done = document.getElementById('inquiryDone');
        document.getElementById('inquiryDoneTitle').textContent = firstName ? `Thank you, ${firstName}.` : 'Thank you.';
        document.getElementById('inquiryDoneText').textContent = mode === 'google'
            ? 'Your inquiry is with the Prima team. We’ll be in touch soon to confirm your consultation.'
            : mode === 'email'
                ? `Your email app should now be open with your answers filled in. Just press send. If nothing opened, email us at ${config.email}.`
                : copied
                    ? 'We copied your answers. Paste them into the Messenger chat that just opened and send.'
                    : 'Messenger is opening. Tell us about your project there and we’ll take it from here.';
        done.hidden = false;
        done.focus({ preventScroll: true });
        keepInView();
        clearDraft();
    }

    async function send(mode, button) {
        const error = panels[reviewIndex].querySelector('.brief-error');
        if (error) error.textContent = '';

        // Bots fill the hidden field; let them think it worked.
        if (form.elements.website?.value) {
            finish(mode);
            return;
        }

        // Data Privacy Act: nothing is sent until the visitor has agreed.
        const consent = form.elements.privacyConsent;
        if (consent && !consent.checked) {
            if (error) error.textContent = 'Please tick the box above to agree to the privacy notice before sending.';
            consent.focus();
            return;
        }

        if (mode === 'email') {
            const subject = `Project inquiry: ${valueOf('name')}`;
            window.location.href = `mailto:${config.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(inquiryText())}`;
            finish('email');
            return;
        }

        if (mode === 'messenger') {
            const copied = await copyText(inquiryText());
            window.open(config.messenger, '_blank', 'noopener');
            finish('messenger', copied);
            return;
        }

        // Never fall back to another form: with no address set up, nothing is sent.
        if (!target?.action) {
            if (error) error.textContent = 'Sending is switched off while this form is being set up. Please send your answers by email or Messenger below.';
            return;
        }

        const label = button.querySelector('span');
        const original = label.textContent;
        button.disabled = true;
        label.textContent = 'Sending…';
        try {
            // Google does not allow reading the reply from another site (no-cors),
            // so a completed request counts as sent. Email and Messenger stay offered.
            await fetch(target.action, { method: 'POST', mode: 'no-cors', body: googlePayload() });
            finish('google');
        } catch {
            button.disabled = false;
            label.textContent = original;
            if (error) error.textContent = `We couldn’t send that just now. Check your connection and try again, or send it by email or Messenger below.`;
        }
    }

    /* ----- Drafts ----- */
    function hasAnswers() {
        return [...form.elements].some(element => element.name && element.name !== 'website'
            && ((['checkbox', 'radio'].includes(element.type) && element.checked) || (!['checkbox', 'radio', 'button'].includes(element.type) && element.value)));
    }

    function saveDraft() {
        try {
            const values = {};
            for (const element of form.elements) {
                if (!element.name || element.name === 'website') continue;
                if (['checkbox', 'radio'].includes(element.type)) {
                    if (element.checked) (values[element.name] ||= []).push(element.value);
                } else if (element.value) {
                    values[element.name] = [element.value];
                }
            }
            localStorage.setItem(DRAFT_KEY, JSON.stringify({ values, step: current, reached }));
        } catch {
            // Storage may be unavailable (private mode); drafts are a convenience only.
        }
    }

    function clearDraft() {
        try {
            localStorage.removeItem(DRAFT_KEY);
        } catch {
            // Ignore unavailable storage.
        }
    }

    function restoreDraft() {
        try {
            const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
            if (!saved?.values) return 0;
            for (const element of form.elements) {
                if (!element.name || element.name === 'website') continue;
                const values = saved.values[element.name];
                if (!values) continue;
                if (['checkbox', 'radio'].includes(element.type)) element.checked = values.includes(element.value);
                else element.value = values[0] ?? '';
            }
            reached = Math.min(Math.max(Number(saved.reached) || 0, 0), reviewIndex);
            return Math.min(Math.max(Number(saved.step) || 0, 0), reached);
        } catch {
            return 0;
        }
    }

    function startOver() {
        clearDraft();
        form.reset();
        reached = 0;
        current = 0;
        document.getElementById('inquiryDone').hidden = true;
        nav.hidden = false;
        panels.forEach((panel, index) => clearProblem(index));
        updateVisibility();
        showStep(0);
    }

    /* ----- Events ----- */
    render();

    form.addEventListener('submit', event => event.preventDefault());

    form.addEventListener('change', event => {
        const target = event.target;
        const question = byId[target.name];

        // Exclusive answers ("None yet", "Not sure yet") clear the others, and the reverse.
        if (question?.exclusive && target.checked) {
            inputsNamed(target.name).forEach(box => {
                if (box !== target && (target.value === question.exclusive || box.value === question.exclusive)) box.checked = false;
            });
        }

        // Enforce the "pick up to N" limit as it happens.
        if (question?.max && target.checked) {
            const picked = inputsNamed(target.name).filter(box => box.checked);
            if (picked.length > question.max) {
                target.checked = false;
                const error = panels[current].querySelector('.brief-error');
                if (error) error.textContent = `Pick up to ${question.max}. Untick one to choose another.`;
                saveDraft();
                return;
            }
        }

        updateVisibility();
        clearProblem(current);
        saveDraft();
    });

    form.addEventListener('input', () => {
        updateVisibility();
        clearProblem(current);
        saveDraft();
        reset.hidden = false;
    });

    form.addEventListener('keydown', event => {
        if (event.key !== 'Enter' || event.target.matches('textarea, button, a')) return;
        event.preventDefault();
        if (current < reviewIndex) advance();
    });

    form.addEventListener('click', event => {
        const jump = event.target.closest('[data-goto]');
        if (jump && !jump.disabled) {
            goTo(Number(jump.dataset.goto));
            return;
        }
        const sender = event.target.closest('[data-send]');
        if (sender) {
            send(sender.dataset.send, sender);
            return;
        }
        if (event.target.closest('#inquiryRestart')) startOver();
    });

    next.addEventListener('click', advance);
    back.addEventListener('click', () => {
        if (current > 0) showStep(current - 1);
    });
    reset.addEventListener('click', () => {
        if (window.confirm('Clear all your answers and start again?')) startOver();
    });

    const startStep = restoreDraft();
    updateVisibility();
    showStep(startStep, { focus: false });
})();
