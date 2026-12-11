/* VYBE Shared App State — Bag, QR Checkout, PJAX Soft Router, Eager Preloader & Hearts */
(function () {
    const STORAGE_KEY = "vybe_bag_v1";
    const IS_HTTP = window.location.protocol === "http:" || window.location.protocol === "https:";
    const CURRENT_SCRIPT_SRC = document.currentScript ? document.currentScript.src : "";
    const ROOT = (() => {
        if (CURRENT_SCRIPT_SRC) {
            try {
                return new URL("../", CURRENT_SCRIPT_SRC).href;
            } catch {
                /* fallback below */
            }
        }
        return document.documentElement.dataset.base || "";
    })();
    window.VYBE_ROOT = ROOT;
    const BASE = IS_HTTP ? ROOT : (document.documentElement.dataset.base || "");

    /* Clean URL bar if opened via /index.html on web host */
    if (IS_HTTP && /\/index\.html$/i.test(window.location.pathname)) {
        const cleanPath = window.location.pathname.replace(/index\.html$/i, "");
        window.history.replaceState(null, "", cleanPath + window.location.search + window.location.hash);
    }

    function loadBag() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    }

    function saveBag(bag) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
        } catch {
            /* ignore storage quota failures */
        }
    }

    function formatInr(num) {
        const val = Number(num);
        const decimals = val % 1 !== 0 ? 3 : 0;
        return "₹" + val.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    }

    function getItemById(id) {
        return (window.VYBE_CATALOG || []).find((x) => x.id === id) || null;
    }

    /* Smooth configurable scroll to top (120ms crisp default, 520ms for infinity footer glide) */
    function fastScrollToTop(duration = 120) {
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const startY = window.scrollY;
        if (reduced || startY <= 4) {
            window.scrollTo({ top: 0, behavior: "instant" });
            return;
        }
        const startTime = performance.now();
        function step(now) {
            const t = Math.min(1, (now - startTime) / duration);
            const eased = duration > 250
                ? (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
                : (1 - Math.pow(1 - t, 3));
            const nextTop = t >= 1 ? 0 : Math.round(startY * (1 - eased));
            try {
                window.scrollTo({ top: nextTop, behavior: "instant" });
            } catch {
                window.scrollTo(0, nextTop);
            }
            if (t < 1) window.requestAnimationFrame(step);
        }
        window.requestAnimationFrame(step);
    }

    /* Toast feedback with optional instant View Bag trigger */
    let toastTimer = null;
    function showToast(msg, includeBagButton = false) {
        let el = document.querySelector("#vybe-toast");
        if (!el) {
            el = document.createElement("div");
            el.id = "vybe-toast";
            el.className = "vybe-toast";
            el.setAttribute("role", "status");
            el.setAttribute("aria-live", "polite");
            document.body.appendChild(el);
        }
        el.innerHTML = "";
        const txt = document.createElement("span");
        txt.textContent = msg;
        el.appendChild(txt);
        if (includeBagButton) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "toast-view-bag-btn";
            btn.textContent = "view bag →";
            btn.addEventListener("click", () => {
                el.classList.remove("is-visible");
                window.VybeBag.open();
            });
            el.appendChild(btn);
        }
        el.classList.add("is-visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => el.classList.remove("is-visible"), 3400);
    }

    /* GPU-smooth Canvas Heart Particle Engine (0 DOM nodes, zero lag on tap or hold) */
    const MAX_HEART_PARTICLES = 900;
    const HEART_COLORS = ["#FF3274", "#FF7649", "#B757C2", "#6739C0", "#ff8ab8", "#f0eeee"];
    let heartCanvas = null;
    let heartCtx = null;
    let heartSprites = null;
    let heartParticles = [];
    let heartRafId = 0;
    let lastFrameTime = 0;
    let pendingWaveTimers = [];
    let madeWithLoveUnlocked = false;
    let spaceTapCount = 0;
    let isSpaceHeld = false;
    let holdTicks = 0;
    let nextHoldBurstAt = 0;
    let celebrationEndsAt = 0;
    let nextBurstAt = 0;
    let burstPatternIndex = 0;
    let footerInfClicks = 0;
    let passScrollTimer = 0;
    let prankPassActive = false;
    try {
        prankPassActive = sessionStorage.getItem("vybe_prank_pass_v1") === "1";
    } catch {
        prankPassActive = false;
    }

    function buildHeartSprites() {
        if (heartSprites) return heartSprites;
        heartSprites = HEART_COLORS.map((hex) => {
            const c = document.createElement("canvas");
            c.width = 128;
            c.height = 128;
            const g = c.getContext("2d");
            g.translate(64, 66);
            g.shadowColor = hex;
            g.shadowBlur = 5;
            g.fillStyle = hex;
            g.beginPath();
            g.moveTo(0, 32);
            g.bezierCurveTo(-42, 4, -46, -30, -19, -34);
            g.bezierCurveTo(-4, -36, 0, -18, 0, -14);
            g.bezierCurveTo(0, -18, 4, -36, 19, -34);
            g.bezierCurveTo(46, -30, 42, 4, 0, 32);
            g.closePath();
            g.fill();
            return c;
        });
        return heartSprites;
    }

    function ensureHeartCanvas() {
        if (!heartCanvas) {
            heartCanvas = document.createElement("canvas");
            heartCanvas.id = "vybe-heart-canvas";
            heartCanvas.className = "heart-canvas";
            heartCanvas.setAttribute("aria-hidden", "true");
            document.body.appendChild(heartCanvas);
            heartCtx = heartCanvas.getContext("2d");
            window.addEventListener("resize", resizeHeartCanvas, { passive: true });
        }
        resizeHeartCanvas();
        buildHeartSprites();
    }

    function resizeHeartCanvas() {
        if (!heartCanvas || !heartCtx) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (heartCanvas.width !== Math.round(w * dpr) || heartCanvas.height !== Math.round(h * dpr)) {
            heartCanvas.width = Math.round(w * dpr);
            heartCanvas.height = Math.round(h * dpr);
            heartCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
    }

    function clearPendingWaveTimers() {
        pendingWaveTimers.forEach((id) => window.clearTimeout(id));
        pendingWaveTimers = [];
    }

    function startHeartLoop() {
        if (heartRafId) return;
        lastFrameTime = performance.now();
        heartRafId = window.requestAnimationFrame(tickHearts);
    }

    function tickHearts(now) {
        heartRafId = 0;
        const dt = Math.min(0.05, Math.max(0.008, (now - lastFrameTime) / 1000));
        lastFrameTime = now;
        const w = window.innerWidth;
        const h = window.innerHeight;

        /* Option B showcase: Self-replicating heart colonies branching from existing hearts while Space is held */
        if (isSpaceHeld && madeWithLoveUnlocked && now >= nextHoldBurstAt) {
            holdTicks += 1;
            nextHoldBurstAt = now + 110;
            const qty = Math.min(28, 8 + Math.floor(holdTicks * 1.4));
            spawnColonyStep(qty);
        }

        /* Continuous 7s whole-screen normal bursts */
        if (celebrationEndsAt > now) {
            if (now >= nextBurstAt) {
                nextBurstAt = now + 720;
                const mode = burstPatternIndex % 3;
                burstPatternIndex += 1;
                if (mode === 0) {
                    spawnHeartWave(32, 1.35, 160, 720, 20, 26);
                    spawnHeartWave(32, 1.35, 160, 720, 80, 74);
                } else if (mode === 1) {
                    spawnHeartWave(32, 1.4, 160, 720, 80, 24);
                    spawnHeartWave(32, 1.4, 160, 720, 20, 76);
                } else {
                    spawnHeartWave(44, 1.45, 180, 920, 50, 50);
                    spawnHeartWave(24, 1.4, 120, 560, 14 + Math.random() * 72, 14 + Math.random() * 72);
                }
            }
        } else if (celebrationEndsAt !== 0) {
            celebrationEndsAt = 0;
        }

        heartCtx.clearRect(0, 0, w, h);

        const nextList = [];
        for (let i = 0; i < heartParticles.length; i += 1) {
            const p = heartParticles[i];
            p.age += dt;
            if (p.age >= p.life) continue;

            const prog = p.age / p.life;
            p.vx *= Math.pow(p.drag, dt * 60);
            p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rot += p.vrot * dt;

            const alpha = prog < 0.14 ? (prog / 0.14) : Math.max(0, 1 - Math.pow((prog - 0.14) / 0.86, 1.7));
            const scale = (0.3 + Math.min(1, prog * 2.1) * 0.92) * (p.size / 64);

            heartCtx.save();
            heartCtx.globalAlpha = alpha * 0.95;
            heartCtx.translate(p.x, p.y);
            heartCtx.rotate(p.rot);
            heartCtx.drawImage(p.sprite, -64 * scale, -64 * scale, 128 * scale, 128 * scale);
            heartCtx.restore();

            nextList.push(p);
        }
        heartParticles = nextList;

        if (heartParticles.length > 0 || celebrationEndsAt > performance.now() || isSpaceHeld) {
            heartRafId = window.requestAnimationFrame(tickHearts);
        } else {
            heartCtx.clearRect(0, 0, w, h);
        }
    }

    /* Option A: Soft floating bloom field for held Spacebar */
    function spawnBloomField(count) {
        ensureHeartCanvas();
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (heartParticles.length + count > MAX_HEART_PARTICLES) {
            heartParticles.splice(0, heartParticles.length + count - MAX_HEART_PARTICLES);
        }
        for (let i = 0; i < count; i += 1) {
            heartParticles.push({
                x: (0.04 + Math.random() * 0.92) * w,
                y: (0.05 + Math.random() * 0.90) * h,
                vx: (Math.random() - 0.5) * 30,
                vy: -12 - Math.random() * 28,
                gravity: 0,
                drag: 0.992,
                rot: (Math.random() - 0.5) * 0.6,
                vrot: (Math.random() - 0.5) * 0.9,
                size: 16 + Math.random() * 28,
                age: 0,
                life: 2.1 + Math.random() * 0.85,
                sprite: heartSprites[Math.floor(Math.random() * heartSprites.length)]
            });
        }
        startHeartLoop();
    }

    /* Option B: Self-replicating colony proliferation budding daughter hearts around living hearts */
    function spawnColonyStep(count) {
        ensureHeartCanvas();
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (heartParticles.length < 6) {
            spawnBloomField(Math.min(10, count));
            return;
        }
        if (heartParticles.length + count > MAX_HEART_PARTICLES) {
            heartParticles.splice(0, heartParticles.length + count - MAX_HEART_PARTICLES);
        }
        const liveCount = heartParticles.length;
        for (let i = 0; i < count; i += 1) {
            const parent = heartParticles[Math.floor(Math.random() * liveCount)];
            const angle = Math.random() * Math.PI * 2;
            const radius = 28 + Math.random() * 78;
            const dx = Math.cos(angle) * radius;
            const dy = Math.sin(angle) * radius;
            const cx = Math.max(24, Math.min(w - 24, parent.x + dx));
            const cy = Math.max(24, Math.min(h - 24, parent.y + dy));
            heartParticles.push({
                x: cx,
                y: cy,
                vx: Math.cos(angle) * (24 + Math.random() * 28),
                vy: Math.sin(angle) * (24 + Math.random() * 28) - 10,
                gravity: 0,
                drag: 0.965,
                rot: (Math.random() - 0.5) * 0.6,
                vrot: (Math.random() - 0.5) * 1.1,
                size: 15 + Math.random() * 27,
                age: 0,
                life: 2.0 + Math.random() * 0.9,
                sprite: heartSprites[Math.floor(Math.random() * heartSprites.length)]
            });
        }
        startHeartLoop();
    }

    /* Single heart wave emitter backed by pooled canvas particles */
    function spawnHeartWave(count, durationSec, minDist, maxDist, originXPct = 50, originYPct = 50) {
        ensureHeartCanvas();
        const w = window.innerWidth;
        const h = window.innerHeight;
        const ox = (originXPct / 100) * w;
        const oy = (originYPct / 100) * h;

        if (heartParticles.length + count > MAX_HEART_PARTICLES) {
            const overflow = heartParticles.length + count - MAX_HEART_PARTICLES;
            heartParticles.splice(0, overflow);
        }

        for (let i = 0; i < count; i += 1) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.48;
            const targetDist = minDist + Math.random() * (maxDist - minDist);
            const speed = (targetDist / durationSec) * (2.25 + Math.random() * 0.5);
            heartParticles.push({
                x: ox + (Math.random() - 0.5) * (w * 0.08),
                y: oy + (Math.random() - 0.5) * (h * 0.08),
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                gravity: 0,
                drag: 0.942,
                rot: (Math.random() - 0.5) * 0.5,
                vrot: (Math.random() - 0.5) * 2.2,
                size: 16 + Math.random() * 26,
                age: 0,
                life: durationSec * (0.88 + Math.random() * 0.28),
                sprite: heartSprites[(i + Math.floor(Math.random() * 3)) % heartSprites.length]
            });
        }
        startHeartLoop();
    }

    /* Full-screen multi-point wave cascade spreading across entire screen */
    function fireFullScreenWaves(wave1 = 44, wave2 = 34) {
        spawnHeartWave(wave1, 0.78, 130, 860, 50, 50);
        spawnHeartWave(24, 0.85, 110, 640, 18, 24);
        spawnHeartWave(24, 0.85, 110, 640, 82, 76);
        pendingWaveTimers.push(window.setTimeout(() => {
            spawnHeartWave(wave2, 1.25, 140, 760, 82, 24);
            spawnHeartWave(wave2, 1.25, 140, 760, 18, 76);
        }, 160));
    }

    /* Multi-wave progressive burst covering the entire screen */
    function launchMultiWaveHearts(compact = false) {
        if (!compact) clearPendingWaveTimers();
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) {
            spawnHeartWave(16, 0.7, 100, 320, 50, 50);
            return;
        }
        if (compact) {
            fireFullScreenWaves(38, 26);
            return;
        }
        fireFullScreenWaves(54, 34);
        pendingWaveTimers.push(window.setTimeout(() => {
            spawnHeartWave(48, 1.85, 160, 880, 50, 50);
        }, 420));
        pendingWaveTimers.push(window.setTimeout(() => {
            spawnHeartWave(26, 2.35, 140, 780, 28, 38);
            spawnHeartWave(26, 2.35, 140, 780, 72, 62);
        }, 740));
    }

    /* Secret 7th Spacebar Tap: 7s full-screen bursts + single-line Osho modal */
    function startSevenSecondLoveMode() {
        clearPendingWaveTimers();
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const oshoModal = document.querySelector("#osho-quote-modal");
        if (oshoModal) oshoModal.classList.add("is-open");

        if (reduced) {
            spawnHeartWave(18, 0.9, 100, 360, 50, 50);
            return;
        }
        celebrationEndsAt = performance.now() + 7000;
        nextBurstAt = performance.now() + 680;
        burstPatternIndex = 1;
        fireFullScreenWaves(52, 34);
        startHeartLoop();
    }

    /* Smooth closing of Osho modal: stops further recurring bursts, lets active hearts fade, and fires one final pop */
    function closeOshoModalWithFinale() {
        const oshoModal = document.querySelector("#osho-quote-modal");
        if (oshoModal) oshoModal.classList.remove("is-open");
        if (celebrationEndsAt > 0) {
            celebrationEndsAt = 0;
            clearPendingWaveTimers();
            fireFullScreenWaves(44, 28);
        }
    }

    let syncMobileDockHook = null;

    function initMobileLiquidDock() {
        const existingDock = document.querySelector("#mobile-bottom-dock");
        if (existingDock) return existingDock;
        const mobDock = document.createElement("nav");
        mobDock.id = "mobile-bottom-dock";
        mobDock.className = "mobile-bottom-dock";
        mobDock.setAttribute("aria-label", "Mobile quick navigation");
        mobDock.innerHTML = `
            <div class="mob-dock-lens" id="mob-dock-lens" aria-hidden="true"></div>
            <a class="mob-dock-item" href="${BASE}" data-dock-tab="home">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>
                <span>home</span>
            </a>
            <a class="mob-dock-item" href="${BASE}wardrobe/" data-dock-tab="wardrobe">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
                <span>wardrobe</span>
            </a>
            <a class="mob-dock-item" href="${BASE}story/" data-dock-tab="story">
                <img class="mob-dock-og-logo" src="${BASE}images/vybe-infinity.webp" alt="" aria-hidden="true">
                <span>story</span>
            </a>
            <a class="mob-dock-item" href="${BASE}contact/" data-dock-tab="contact">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                <span>contact</span>
            </a>
            <button class="mob-dock-item mob-dock-bag" type="button" data-open-bag data-dock-tab="bag" aria-label="open your vybe bag">
                <span class="mob-dock-bag-wrap">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>
                    <span class="mob-dock-badge" data-bag-count>0</span>
                </span>
                <span>bag</span>
            </button>
        `;
        document.body.appendChild(mobDock);
        return mobDock;
    }

    /* Public Bag API */
    let bagLastOpenedAt = 0;
    window.VybeBag = {
        add(id) {
            const item = getItemById(id);
            if (!item) return;
            const bag = loadBag();
            const existing = bag.find((b) => b.id === id);
            if (existing) {
                existing.qty += 1;
            } else {
                bag.push({ id: item.id, qty: 1 });
            }
            saveBag(bag);
            renderBagUI();
            showToast(`added "${item.name}" to your vybe bag`, true);
        },
        updateQty(id, delta) {
            const bag = loadBag();
            const entry = bag.find((b) => b.id === id);
            if (!entry) return;
            entry.qty += delta;
            saveBag(bag.filter((b) => b.qty > 0));
            renderBagUI();
        },
        remove(id) {
            saveBag(loadBag().filter((b) => b.id !== id));
            renderBagUI();
        },
        clear() {
            saveBag([]);
            renderBagUI();
        },
        isOpen() {
            const drawer = document.querySelector("#bag-drawer");
            return Boolean(drawer && drawer.classList.contains("is-open"));
        },
        open() {
            const toast = document.querySelector(".vybe-toast");
            if (toast) toast.classList.remove("is-visible");
            const drawer = document.querySelector("#bag-drawer");
            const backdrop = document.querySelector("#bag-backdrop");
            if (!drawer || !backdrop) return;
            bagLastOpenedAt = performance.now();
            void drawer.offsetWidth;
            drawer.classList.add("is-open");
            backdrop.classList.add("is-open");
            drawer.setAttribute("aria-hidden", "false");
            renderBagUI();
            if (typeof syncMobileDockHook === "function") syncMobileDockHook(false);
        },
        close() {
            const drawer = document.querySelector("#bag-drawer");
            const backdrop = document.querySelector("#bag-backdrop");
            if (!drawer || !backdrop) return;
            drawer.classList.remove("is-open");
            backdrop.classList.remove("is-open");
            drawer.setAttribute("aria-hidden", "true");
            if (typeof syncMobileDockHook === "function") syncMobileDockHook(false);
        }
    };

    function injectSharedModals() {
        if (!document.querySelector("#bag-drawer")) {
            const wrap = document.createElement("div");
            wrap.innerHTML = `
                <div class="bag-backdrop" id="bag-backdrop"></div>
                <aside class="bag-drawer" id="bag-drawer" aria-label="your vybe bag and checkout" aria-hidden="true">
                    <div class="bag-header">
                        <h2>your vybe bag (<span id="drawer-bag-count">0</span>)</h2>
                        <button class="bag-close" id="bag-close-btn" type="button" aria-label="close bag">×</button>
                    </div>
                    <div class="bag-scroll">
                        <div id="bag-empty-state" class="bag-empty">
                            <p>your bag is empty right now.</p>
                            <p><a class="btn-primary" href="${BASE}wardrobe/">explore wardrobe →</a></p>
                        </div>

                        <div id="bag-active-state" hidden>
                            <div class="bag-items" id="bag-items-list"></div>

                            <div class="bag-summary">
                                <div class="summary-row">
                                    <span>rental subtotal (1 day)</span>
                                    <span id="bag-subtotal">₹0</span>
                                </div>
                                <div class="summary-row discount">
                                    <span>vybe launch pass discount</span>
                                    <span id="bag-discount">-₹0</span>
                                </div>
                                <div class="summary-row total">
                                    <span>payable total</span>
                                    <span id="bag-total">₹1</span>
                                </div>
                            </div>

                            <form class="checkout-box" id="checkout-form" novalidate>
                                <input type="text" name="_honey" tabindex="-1" autocomplete="off" style="display:none;" aria-hidden="true">
                                <div class="field">
                                    <label for="co-name">full name</label>
                                    <input id="co-name" name="name" type="text" placeholder="your full name" required>
                                </div>
                                <div class="field">
                                    <label for="co-phone">phone number</label>
                                    <input id="co-phone" name="phone" type="tel" placeholder="10-digit mobile number" required>
                                </div>
                                <div class="field">
                                    <label for="co-email">email address</label>
                                    <input id="co-email" name="email" type="email" placeholder="you@example.com" required>
                                </div>
                                <div class="field">
                                    <label for="co-address">delivery address</label>
                                    <input id="co-address" name="address" type="text" placeholder="hostel / flat, street, city" required>
                                </div>

                                <div class="qr-panel">
                                    <p><strong>scan to pay :)</strong></p>
                                    <img src="${BASE}images/qr-upi.webp?v=20261207f" alt="Shubham Sharma UPI QR code for checkout" decoding="async">
                                    <p>pay from any upi app :D</p>
                                </div>

                                <div class="form-status" id="checkout-error" role="alert"></div>

                                <button class="btn-primary" id="place-order-btn" type="submit">
                                    i've paid · place order
                                </button>
                            </form>
                        </div>

                        <div class="order-confirmed-card" id="order-confirmed-card" aria-live="polite">
                            <div class="check-circle" aria-hidden="true">✓</div>
                            <h3 style="text-transform:lowercase; font-size:28px;">payment confirmed!</h3>
                            <p id="order-ref-line" style="color:#aaa6a6; font-size:13px; margin:6px 0 12px;"></p>
                            <p style="font-size:17px; color:#b7f5cf; font-weight:600; margin:0 0 16px;">
                                wait till 30th february for your order to arrive.
                            </p>
                            <button class="btn-ghost" id="order-done-btn" type="button">keep exploring →</button>
                        </div>
                    </div>
                </aside>
            `;
            document.body.appendChild(wrap);

            document.querySelector("#bag-close-btn").addEventListener("click", () => window.VybeBag.close());
            document.querySelector("#bag-backdrop").addEventListener("click", () => {
                if (performance.now() - bagLastOpenedAt < 450) return;
                window.VybeBag.close();
            });
            document.querySelector("#bag-drawer").addEventListener("click", (e) => {
                if (performance.now() - bagLastOpenedAt < 450) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            }, true);

            const checkoutForm = document.querySelector("#checkout-form");
            const placeBtn = document.querySelector("#place-order-btn");
            const errBox = document.querySelector("#checkout-error");
            const confirmedCard = document.querySelector("#order-confirmed-card");

            const CHECKOUT_WEB3FORMS_KEY = "f9a0605e-ece3-4ed1-bd63-421f9cc566a8";

            checkoutForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const honey = checkoutForm.querySelector('input[name="_honey"]');
                if (honey && honey.value.trim() !== "") return;

                errBox.className = "form-status";
                errBox.textContent = "";

                const name = document.querySelector("#co-name").value.trim();
                const phone = document.querySelector("#co-phone").value.trim();
                const email = document.querySelector("#co-email").value.trim();
                const addr = document.querySelector("#co-address").value.trim();

                if (!name || phone.length < 8 || !email.includes("@") || !addr) {
                    errBox.textContent = "please fill your name, valid phone, email, and delivery address first.";
                    errBox.classList.add("is-visible", "is-error");
                    return;
                }

                const bag = loadBag();
                const totalQty = bag.reduce((sum, entry) => sum + entry.qty, 0);
                const itemsSummary = bag.map((entry, idx) => {
                    const item = getItemById(entry.id);
                    return item
                        ? `${idx + 1}. ${item.name} × ${entry.qty} (${formatInr(item.price * entry.qty)})`
                        : `${idx + 1}. ${entry.id} × ${entry.qty}`;
                }).join("\n");
                const subtotal = bag.reduce((sum, entry) => {
                    const item = getItemById(entry.id);
                    return sum + (item ? item.price * entry.qty : 0);
                }, 0);
                const payable = prankPassActive ? 0.001 : 1;
                const orderId = "VYBE-" + Math.floor(1000 + Math.random() * 9000);

                placeBtn.disabled = true;
                placeBtn.textContent = "verifying & sending confirmation...";

                const sendEmail = fetch("https://api.web3forms.com/submit", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Accept": "application/json" },
                    body: JSON.stringify({
                        access_key: CHECKOUT_WEB3FORMS_KEY,
                        subject: `VYBE Order — ${name} (${formatInr(payable)})`,
                        "Full Name": name,
                        "Phone Number": phone,
                        "Email Address": email,
                        "Delivery Address": addr,
                        "Amount Paid": formatInr(payable),
                        "Total Amount": formatInr(subtotal),
                        "Payable Amount": formatInr(payable),
                        "How Many Items Ordered": `${totalQty} ${totalQty === 1 ? "item" : "items"}`,
                        "Items Ordered": itemsSummary || "(none)"
                    })
                }).catch(() => null);

                const minDelay = new Promise((res) => window.setTimeout(res, 950));
                await Promise.all([sendEmail, minDelay]);

                document.querySelector("#order-ref-line").textContent = `order ${orderId} · booked for ${name.toLowerCase()}`;
                document.querySelector("#bag-active-state").hidden = true;
                confirmedCard.classList.add("is-visible");
                launchMultiWaveHearts();
                saveBag([]);
                updateHeaderCounts(0);
                placeBtn.disabled = false;
                placeBtn.textContent = "i've paid · place order";
                checkoutForm.reset();
            });

            document.querySelector("#order-done-btn").addEventListener("click", () => {
                confirmedCard.classList.remove("is-visible");
                window.VybeBag.close();
                renderBagUI();
            });
        }

        /* ₹0.001 Prank Launch Pass Modal (4-Color Gradient) triggered on 3rd footer infinity tap */
        if (!document.querySelector("#vybe-pass-modal")) {
            const modal = document.createElement("div");
            modal.className = "pass-modal-backdrop is-pass-prank";
            modal.id = "vybe-pass-modal";
            modal.setAttribute("role", "dialog");
            modal.setAttribute("aria-modal", "true");
            modal.setAttribute("aria-labelledby", "pass-modal-title");
            modal.innerHTML = `
                <div class="pass-modal-card">
                    <button class="bag-close" id="close-pass-x" type="button" aria-label="close pass modal" style="position:absolute; top:14px; right:14px;">×</button>
                    <p class="section-label">secret vybe prank unlocked</p>
                    <h2 id="pass-modal-title" style="font-size:28px; text-transform:lowercase;">rent any look today for</h2>
                    <div class="pass-price-pop">₹0.001</div>
                    <p style="color:#c8c4c4; font-size:14.5px; margin:0 0 22px;">
                        tapped infinity 3× — your launch discount just dropped from ₹1 all the way down to ₹0.001 at checkout.
                    </p>
                    <div style="display:flex; justify-content:center;">
                        <a class="btn-primary" href="${BASE}wardrobe/">shop wardrobe now →</a>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);

            modal.addEventListener("click", (e) => {
                if (e.target === modal || e.target.id === "close-pass-x") {
                    modal.classList.remove("is-open");
                }
            });
        }

        /* Osho Quotation Modal triggered on 7th Spacebar love tap (clean single-line, zero timer) */
        if (!document.querySelector("#osho-quote-modal")) {
            const oshoModal = document.createElement("div");
            oshoModal.className = "pass-modal-backdrop is-osho";
            oshoModal.id = "osho-quote-modal";
            oshoModal.setAttribute("role", "dialog");
            oshoModal.setAttribute("aria-modal", "true");
            oshoModal.setAttribute("aria-labelledby", "osho-modal-title");
            oshoModal.innerHTML = `
                <div class="pass-modal-card">
                    <button class="bag-close" id="close-osho-x" type="button" aria-label="close quote" style="position:absolute; top:14px; right:14px;">×</button>
                    <p class="section-label">vybe · note to self</p>
                    <h2 id="osho-modal-title" class="osho-quote-text">“life begins, when fear ends.”</h2>
                    <p class="osho-author">— osho</p>
                    <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
                        <button class="btn-primary" type="button" id="close-osho-modal">keep moving ♥</button>
                    </div>
                </div>
            `;
            document.body.appendChild(oshoModal);

            oshoModal.addEventListener("click", (e) => {
                if (e.target === oshoModal || e.target.id === "close-osho-modal" || e.target.id === "close-osho-x") {
                    closeOshoModalWithFinale();
                }
            });
        }
    }

    function updateHeaderCounts(totalItems) {
        document.querySelectorAll("[data-bag-count]").forEach((el) => {
            el.textContent = String(totalItems);
        });
        const drawerCount = document.querySelector("#drawer-bag-count");
        if (drawerCount) drawerCount.textContent = String(totalItems);
    }

    function renderBagUI() {
        const bag = loadBag();
        const totalQty = bag.reduce((sum, entry) => sum + entry.qty, 0);
        updateHeaderCounts(totalQty);

        const listEl = document.querySelector("#bag-items-list");
        const emptyEl = document.querySelector("#bag-empty-state");
        const activeEl = document.querySelector("#bag-active-state");
        const confirmedCard = document.querySelector("#order-confirmed-card");
        if (!listEl || !emptyEl || !activeEl) return;

        if (confirmedCard && confirmedCard.classList.contains("is-visible") && totalQty === 0) {
            emptyEl.hidden = true;
            activeEl.hidden = true;
            return;
        }

        if (confirmedCard) confirmedCard.classList.remove("is-visible");

        if (bag.length === 0) {
            emptyEl.hidden = false;
            activeEl.hidden = true;
            listEl.innerHTML = "";
            return;
        }

        emptyEl.hidden = true;
        activeEl.hidden = false;

        let subtotal = 0;
        listEl.innerHTML = "";

        bag.forEach((entry) => {
            const item = getItemById(entry.id);
            if (!item) return;
            subtotal += item.price * entry.qty;

            const row = document.createElement("div");
            row.className = "bag-item";
            const thumb = item.image
                ? `<img src="${BASE}${item.image}" alt="${item.name}">`
                : `<div class="product-svg-stage" style="padding:6px;">${window.renderGarmentSvg(item.art, item.accent)}</div>`;

            const catLabel = item.category === "uppers" ? "dresses & tops" : item.category.replace("-", " ");
            row.innerHTML = `
                <div class="bag-item-thumb">${thumb}</div>
                <div class="bag-item-info">
                    <h4>${item.name}</h4>
                    <p>${catLabel} · ${formatInr(item.price)}/day</p>
                    <div class="bag-qty-row">
                        <button class="qty-btn" type="button" data-qty="-1" aria-label="decrease quantity">−</button>
                        <span>${entry.qty}</span>
                        <button class="qty-btn" type="button" data-qty="1" aria-label="increase quantity">+</button>
                        <button class="bag-remove" type="button">remove</button>
                    </div>
                </div>
                <strong>${formatInr(item.price * entry.qty)}</strong>
            `;

            row.querySelector('[data-qty="-1"]').addEventListener("click", () => window.VybeBag.updateQty(item.id, -1));
            row.querySelector('[data-qty="1"]').addEventListener("click", () => window.VybeBag.updateQty(item.id, 1));
            row.querySelector(".bag-remove").addEventListener("click", () => window.VybeBag.remove(item.id));
            listEl.appendChild(row);
        });

        const payable = prankPassActive ? 0.001 : 1;
        const discount = Math.max(0, subtotal - payable);
        document.querySelector("#bag-subtotal").textContent = formatInr(subtotal);
        document.querySelector("#bag-discount").textContent = "-" + formatInr(discount);
        document.querySelector("#bag-total").textContent = formatInr(payable);
    }

    document.addEventListener("DOMContentLoaded", () => {
        injectSharedModals();

        /* Floating top-right subtle Bag trigger shown only when header docks as right sidebar */
        if (!document.querySelector("#floating-bag-corner")) {
            const floatBag = document.createElement("button");
            floatBag.id = "floating-bag-corner";
            floatBag.type = "button";
            floatBag.className = "bag-trigger floating-bag-corner";
            floatBag.setAttribute("data-open-bag", "");
            floatBag.setAttribute("aria-label", "open your vybe bag");
            floatBag.innerHTML = '<span>bag</span><span class="bag-count" data-bag-count>0</span>';
            document.body.appendChild(floatBag);
        }

        initMobileLiquidDock();
        renderBagUI();

        /* Delegated bag trigger so both persistent chrome and PJAX-swapped main buttons work */
        document.addEventListener("click", (e) => {
            if (e.target && e.target.closest && e.target.closest("[data-open-bag]")) {
                if (e.target.closest("#mobile-bottom-dock")) return;
                window.VybeBag.open();
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                window.VybeBag.close();
                const passModal = document.querySelector("#vybe-pass-modal");
                if (passModal) passModal.classList.remove("is-open");
                const oshoModal = document.querySelector("#osho-quote-modal");
                if (oshoModal && oshoModal.classList.contains("is-open")) {
                    closeOshoModalWithFinale();
                }
                return;
            }
            /* Spacebar: locked until user clicks "made w/ love, by shub <3"; after unlock, tap 1-6 cascades, tap 7 Osho, hold blooms */
            if (madeWithLoveUnlocked && e.code === "Space" && !e.ctrlKey && !e.metaKey && !e.altKey) {
                const tag = document.activeElement ? document.activeElement.tagName : "";
                if (!["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(tag)) {
                    e.preventDefault();
                    if (e.repeat) {
                        if (!isSpaceHeld) {
                            isSpaceHeld = true;
                            holdTicks = 0;
                            nextHoldBurstAt = 0;
                            startHeartLoop();
                        }
                        return;
                    }
                    isSpaceHeld = true;
                    holdTicks = 0;
                    nextHoldBurstAt = performance.now() + 140;
                    spaceTapCount += 1;
                    if (spaceTapCount >= 7) {
                        spaceTapCount = 0;
                        startSevenSecondLoveMode();
                    } else {
                        launchMultiWaveHearts(true);
                    }
                }
            }
        });

        document.addEventListener("keyup", (e) => {
            if (e.code === "Space") {
                isSpaceHeld = false;
                holdTicks = 0;
            }
        });

        window.addEventListener("blur", () => {
            isSpaceHeld = false;
            holdTicks = 0;
        });

        /* Smooth scroll-hover guard + Resume-style reveals (synchronous sweep so jumping never hides sections) */
        let scrollHoverTimer = 0;
        window.addEventListener("scroll", () => {
            if (!document.body.classList.contains("vybe-is-scrolling")) {
                document.body.classList.add("vybe-is-scrolling");
            }
            window.clearTimeout(scrollHoverTimer);
            scrollHoverTimer = window.setTimeout(() => {
                document.body.classList.remove("vybe-is-scrolling");
            }, 110);
        }, { passive: true });

        let revealObs = null;
        let revealScrollHandler = null;
        function setupReveals() {
            if (revealObs) {
                revealObs.disconnect();
                revealObs = null;
            }
            if (revealScrollHandler) {
                window.removeEventListener("scroll", revealScrollHandler);
                window.removeEventListener("resize", revealScrollHandler);
                revealScrollHandler = null;
            }
            const reveals = Array.from(document.querySelectorAll(".reveal-unit"));
            if (!reveals.length) return;

            const sweepReveals = () => {
                const vh = window.innerHeight || 800;
                let anyLeft = false;
                for (let i = 0; i < reveals.length; i += 1) {
                    const el = reveals[i];
                    if (el.classList.contains("is-revealed")) continue;
                    const r = el.getBoundingClientRect();
                    if (r.top < vh * 1.15 || r.bottom <= vh) {
                        el.classList.add("is-revealed");
                        if (revealObs) revealObs.unobserve(el);
                    } else {
                        anyLeft = true;
                    }
                }
                if (!anyLeft && revealScrollHandler) {
                    window.removeEventListener("scroll", revealScrollHandler);
                    window.removeEventListener("resize", revealScrollHandler);
                    revealScrollHandler = null;
                    if (revealObs) {
                        revealObs.disconnect();
                        revealObs = null;
                    }
                }
            };

            if ("IntersectionObserver" in window) {
                revealObs = new IntersectionObserver((entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add("is-revealed");
                            if (revealObs) revealObs.unobserve(entry.target);
                        }
                    });
                }, { rootMargin: "240px 0px 6% 0px", threshold: 0.01 });
                reveals.forEach((el) => {
                    if (!el.classList.contains("is-revealed")) revealObs.observe(el);
                });
            }

            sweepReveals();
            if (reveals.some((el) => !el.classList.contains("is-revealed"))) {
                revealScrollHandler = sweepReveals;
                window.addEventListener("scroll", revealScrollHandler, { passive: true });
                window.addEventListener("resize", revealScrollHandler, { passive: true });
            }
        }

        /* Story provenance card flip (cleanly bound once per PJAX render) */
        window.initVybeStory = function initVybeStory() {
            const card = document.getElementById("about-flip-card");
            if (!card || card.dataset.vybeBound === "1") return;
            card.dataset.vybeBound = "1";
            const toggle = () => {
                const flipped = card.classList.toggle("is-flipped");
                card.setAttribute("aria-pressed", String(flipped));
            };
            card.addEventListener("click", toggle);
            card.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle();
                }
            });
        };

        /* Resume-style Right-Side Floating Navigation Dock on Scroll (>= 1101px) */
        const siteHeader = document.querySelector(".site-header");
        const floatBagBtn = document.querySelector("#floating-bag-corner");
        const syncSidebarNav = () => {
            if (!siteHeader) return;
            const docked = window.innerWidth >= 1101 && window.scrollY > 140;
            siteHeader.classList.toggle("nav-sidebar", docked);
            if (floatBagBtn) floatBagBtn.classList.toggle("is-visible", docked);
        };
        if (siteHeader) {
            syncSidebarNav();
            window.addEventListener("scroll", syncSidebarNav, { passive: true });
            window.addEventListener("resize", syncSidebarNav, { passive: true });
        }

        /* Mobile menu toggle */
        const menuToggle = document.querySelector("#menu-toggle");
        const siteNav = document.querySelector("#site-nav");
        if (menuToggle && siteNav) {
            menuToggle.addEventListener("click", () => {
                const open = siteNav.classList.toggle("is-open");
                menuToggle.setAttribute("aria-expanded", String(open));
            });
        }

        setupReveals();
        window.initVybeStory();

        /* Back to top */
        const backToTop = document.querySelector("#back-to-top");
        if (backToTop) {
            backToTop.addEventListener("click", (e) => {
                e.preventDefault();
                fastScrollToTop();
            });
        }

        /* Made w/ love multi-wave hearts + fast scroll (unlocks Spacebar heart mode cleanly) */
        const loveBtn = document.querySelector("#love-easter-egg");
        if (loveBtn) {
            loveBtn.addEventListener("click", () => {
                loveBtn.blur();
                madeWithLoveUnlocked = true;
                spaceTapCount = 0;
                launchMultiWaveHearts(false);
                fastScrollToTop();
            });
        }

        /* Footer Infinity Sign:
           First 3 taps: stay anchored at footer until 3rd tap unlocks ₹0.001 4-color gradient popup.
           Subsequent loops: tap 1 & 2 scroll smoothly to top; tap 3 scrolls to top + opens popup. */
        const passBtn = document.querySelector("#vybe-pass-trigger");
        if (passBtn) {
            passBtn.addEventListener("click", () => {
                passBtn.blur();
                window.clearTimeout(passScrollTimer);
                footerInfClicks += 1;

                if (!prankPassActive) {
                    if (footerInfClicks >= 3) {
                        footerInfClicks = 0;
                        prankPassActive = true;
                        try {
                            sessionStorage.setItem("vybe_prank_pass_v1", "1");
                        } catch {
                            /* ignore storage errors */
                        }
                        renderBagUI();
                        const modal = document.querySelector("#vybe-pass-modal");
                        if (modal) modal.classList.add("is-open");
                        spawnHeartWave(32, 1.0, 120, 520, 50, 55);
                    }
                    return;
                }

                if (footerInfClicks % 3 === 0) {
                    footerInfClicks = 0;
                    fastScrollToTop(520);
                    const modal = document.querySelector("#vybe-pass-modal");
                    if (modal) modal.classList.add("is-open");
                    spawnHeartWave(32, 1.0, 120, 520, 50, 55);
                } else {
                    passScrollTimer = window.setTimeout(() => fastScrollToTop(520), 220);
                }
            });
        }

        /* ── PJAX Soft Router & Eager Background Preloader ─────────────────────── */
        const ROUTE_CACHE = new Map();
        const ROUTE_INFLIGHT = new Map();
        const DECODED_IMAGE_CACHE = new Map();
        let activeNavToken = 0;

        function normalizeRoutePath(pathname) {
            let p = String(pathname || "/").replace(/\/index\.html$/i, "/");
            if (!p.endsWith("/")) p += "/";
            return p;
        }

        function routeCacheKey(urlLike) {
            const u = urlLike instanceof URL ? urlLike : new URL(urlLike, window.location.href);
            return u.origin + normalizeRoutePath(u.pathname);
        }

        const KNOWN_ROUTE_PATHS = (() => {
            if (!IS_HTTP || !ROOT) return new Set();
            return new Set(["", "wardrobe/", "story/", "contact/"].map((seg) => normalizeRoutePath(new URL(seg, ROOT).pathname)));
        })();

        function isInternalPjaxTarget(hrefUrl) {
            if (!IS_HTTP || !hrefUrl) return false;
            if (hrefUrl.origin !== window.location.origin) return false;
            return KNOWN_ROUTE_PATHS.has(normalizeRoutePath(hrefUrl.pathname));
        }

        function isSpecialAttr(raw) {
            return !raw || /^(#|mailto:|tel:|javascript:|data:)/i.test(raw.trim());
        }

        function resolveContainerUrls(container, baseHref) {
            if (!container || !baseHref) return;
            container.querySelectorAll("[src]").forEach((el) => {
                const raw = el.getAttribute("src");
                if (isSpecialAttr(raw)) return;
                try {
                    el.setAttribute("src", new URL(raw, baseHref).href);
                } catch {
                    /* ignore invalid URL */
                }
            });
            container.querySelectorAll("a[href]").forEach((el) => {
                const raw = el.getAttribute("href");
                if (isSpecialAttr(raw)) return;
                try {
                    el.setAttribute("href", new URL(raw, baseHref).href);
                } catch {
                    /* ignore invalid URL */
                }
            });
        }

        if (IS_HTTP) {
            const initHref = window.location.href;
            resolveContainerUrls(document.querySelector(".site-header"), initHref);
            resolveContainerUrls(document.querySelector(".site-footer"), initHref);
            resolveContainerUrls(document.querySelector("#mobile-bottom-dock"), initHref);
        }

        function syncActiveNav(urlObj) {
            const targetPath = normalizeRoutePath(urlObj.pathname);
            document.querySelectorAll(".site-nav a, .mobile-bottom-dock a.mob-dock-item").forEach((link) => {
                try {
                    const linkPath = normalizeRoutePath(new URL(link.href, window.location.href).pathname);
                    link.classList.toggle("is-active", linkPath === targetPath);
                } catch {
                    /* ignore */
                }
            });
            if (typeof syncMobileDockHook === "function") syncMobileDockHook(false);
        }
        syncActiveNav(new URL(window.location.href));

        function fetchRouteHtml(urlLike) {
            if (!IS_HTTP) return Promise.resolve("");
            const key = routeCacheKey(urlLike);
            if (ROUTE_CACHE.has(key)) return Promise.resolve(ROUTE_CACHE.get(key));
            if (ROUTE_INFLIGHT.has(key)) return ROUTE_INFLIGHT.get(key);

            const req = fetch(key, { credentials: "same-origin" })
                .then((res) => {
                    if (!res.ok) throw new Error("HTTP " + res.status);
                    return res.text();
                })
                .then((html) => {
                    ROUTE_CACHE.set(key, html);
                    ROUTE_INFLIGHT.delete(key);
                    return html;
                })
                .catch((err) => {
                    ROUTE_INFLIGHT.delete(key);
                    throw err;
                });

            ROUTE_INFLIGHT.set(key, req);
            return req;
        }

        function warmAndDecodeImage(srcUrl) {
            if (!srcUrl) return Promise.resolve();
            if (DECODED_IMAGE_CACHE.has(srcUrl)) {
                return DECODED_IMAGE_CACHE.get(srcUrl).promise;
            }
            const entry = { img: null, promise: null, loaded: false };
            const img = new Image();
            img.decoding = "async";
            entry.img = img;
            const promise = new Promise((resolve) => {
                const finish = () => {
                    entry.loaded = true;
                    resolve();
                };
                const done = () => {
                    if (typeof img.decode === "function") {
                        img.decode().catch(() => {}).finally(finish);
                    } else {
                        finish();
                    }
                };
                img.addEventListener("load", done, { once: true });
                img.addEventListener("error", finish, { once: true });
                img.src = srcUrl;
                if (img.complete) done();
            });
            entry.promise = promise;
            DECODED_IMAGE_CACHE.set(srcUrl, entry);
            return promise;
        }

        const routesPrefetchPromise = IS_HTTP && ROOT
            ? Promise.all(["", "wardrobe/", "story/", "contact/"].map((seg) => fetchRouteHtml(new URL(seg, ROOT).href).catch(() => {})))
            : Promise.resolve();

        const preloadQueue = [];
        const queuedUrlSet = new Set();
        let activeWorkersRunning = 0;

        function drainPreloadQueue() {
            const MAX_WORKERS = 6;
            while (activeWorkersRunning < MAX_WORKERS && preloadQueue.length > 0) {
                activeWorkersRunning += 1;
                (async () => {
                    try {
                        while (preloadQueue.length > 0) {
                            const nextUrl = preloadQueue.shift();
                            queuedUrlSet.delete(nextUrl);
                            if (nextUrl) await warmAndDecodeImage(nextUrl);
                        }
                    } finally {
                        activeWorkersRunning -= 1;
                    }
                })();
            }
        }

        window.VybePreloader = {
            isReady(url) {
                const e = DECODED_IMAGE_CACHE.get(url);
                return Boolean(e && e.loaded);
            },
            warm(url, priorityHead = false) {
                if (!url) return Promise.resolve();
                const existing = DECODED_IMAGE_CACHE.get(url);
                if (existing) return existing.promise;
                if (priorityHead) {
                    if (queuedUrlSet.has(url)) {
                        const idx = preloadQueue.indexOf(url);
                        if (idx > -1) preloadQueue.splice(idx, 1);
                    }
                    return warmAndDecodeImage(url);
                }
                if (!queuedUrlSet.has(url)) {
                    queuedUrlSet.add(url);
                    preloadQueue.push(url);
                    drainPreloadQueue();
                }
                return DECODED_IMAGE_CACHE.has(url) ? DECODED_IMAGE_CACHE.get(url).promise : Promise.resolve();
            },
            prioritize(urls) {
                if (!Array.isArray(urls) || !urls.length) return;
                for (let i = urls.length - 1; i >= 0; i -= 1) {
                    const u = urls[i];
                    if (!u) continue;
                    const cached = DECODED_IMAGE_CACHE.get(u);
                    if (cached && cached.loaded) continue;
                    const existingIdx = preloadQueue.indexOf(u);
                    if (existingIdx > -1) preloadQueue.splice(existingIdx, 1);
                    queuedUrlSet.add(u);
                    preloadQueue.unshift(u);
                }
                drainPreloadQueue();
            }
        };

        function startEagerPreload() {
            if (!IS_HTTP || !ROOT) return Promise.resolve();
            const routeUrls = ["", "wardrobe/", "story/", "contact/"].map((seg) => new URL(seg, ROOT).href);
            const staticImages = [
                "images/milky-way.webp",
                "images/poster/poster-clean-base.webp",
                "images/poster/cutout-dinner.webp",
                "images/poster/cutout-concert.webp",
                "images/poster/cutout-party.webp",
                "images/poster/cutout-trip.webp",
                "images/poster/cutout-night.webp",
                "images/poster-preview.webp",
                "images/shubham-portrait.webp",
                "images/qr-upi.webp?v=20261207f",
                "images/vybe-og-mark.webp",
                "images/vybe-infinity.webp",
            ];

            /* Sort catalog images in the exact top-to-bottom visual order rendered on /wardrobe/ */
            const sortedCatalog = Array.isArray(window.VYBE_CATALOG)
                ? window.VYBE_CATALOG.filter((item) => item && item.image).slice().sort((a, b) => {
                    if (a.isCutout && !b.isCutout) return -1;
                    if (!a.isCutout && b.isCutout) return 1;
                    if (a.category === "full-kits" && b.category !== "full-kits") return -1;
                    if (b.category === "full-kits" && a.category !== "full-kits") return 1;
                    return 0;
                })
                : [];
            const catalogImages = sortedCatalog.map((item) => item.image);

            const uniqueImageUrls = Array.from(
                new Set(staticImages.concat(catalogImages).map((rel) => new URL(rel, ROOT).href))
            );

            const readyPromise = routesPrefetchPromise.then(() => {
                uniqueImageUrls.forEach((u) => {
                    const cached = DECODED_IMAGE_CACHE.get(u);
                    if (!(cached && cached.loaded) && !queuedUrlSet.has(u)) {
                        queuedUrlSet.add(u);
                        preloadQueue.push(u);
                    }
                });
                drainPreloadQueue();
            });

            window.VybePreload = {
                routesTotal: routeUrls.length,
                imagesTotal: uniqueImageUrls.length,
                get routesCached() { return ROUTE_CACHE.size; },
                get imagesDecoded() { return DECODED_IMAGE_CACHE.size; },
                whenReady: readyPromise,
            };
            return readyPromise;
        }

            let activeRouteIdentity = routeCacheKey(window.location.href) + window.location.search;

            async function navigatePjax(targetUrl, pushState, dockOpts = null) {
            const navToken = ++activeNavToken;
            syncActiveNav(targetUrl);
            let html = "";
            try {
                html = await fetchRouteHtml(targetUrl.href);
            } catch {
                window.location.href = targetUrl.href;
                return;
            }
            if (navToken !== activeNavToken) return;

            const doc = new DOMParser().parseFromString(html, "text/html");
            const nextMain = doc.querySelector("main");
            const currMain = document.querySelector("main");
            if (!nextMain || !currMain) {
                window.location.href = targetUrl.href;
                return;
            }

            resolveContainerUrls(nextMain, targetUrl.href);

            if (pushState && targetUrl.href !== window.location.href) {
                window.history.pushState({ pjax: true }, doc.title || document.title, targetUrl.href);
            }
            activeRouteIdentity = routeCacheKey(targetUrl.href) + targetUrl.search;

            const importedMain = document.importNode(nextMain, true);
            const enterClass = (window.innerWidth <= 1100 || (dockOpts && dockOpts.fromDock))
                ? "mob-main-fade"
                : "vybe-page-enter";
            importedMain.classList.add(enterClass);
            importedMain.addEventListener("animationend", () => {
                importedMain.classList.remove(enterClass);
            }, { once: true });
            currMain.replaceWith(importedMain);
            if (doc.title) document.title = doc.title;

            /* Close mobile menu or open drawers cleanly on route transition */
            if (siteNav && siteNav.classList.contains("is-open")) {
                siteNav.classList.remove("is-open");
                if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
            }
            window.VybeBag.close();
            const passModal = document.querySelector("#vybe-pass-modal");
            if (passModal) passModal.classList.remove("is-open");
            const oshoModal = document.querySelector("#osho-quote-modal");
            if (oshoModal && oshoModal.classList.contains("is-open")) {
                oshoModal.classList.remove("is-open");
            }

            if (targetUrl.hash) {
                const hashId = decodeURIComponent(targetUrl.hash.slice(1));
                const hashTarget = document.getElementById(hashId);
                if (hashTarget) {
                    hashTarget.scrollIntoView({ behavior: "instant" });
                } else {
                    try { window.scrollTo({ top: 0, behavior: "instant" }); } catch { window.scrollTo(0, 0); }
                    document.documentElement.scrollTop = 0;
                    document.body.scrollTop = 0;
                }
            } else {
                try { window.scrollTo({ top: 0, behavior: "instant" }); } catch { window.scrollTo(0, 0); }
                document.documentElement.scrollTop = 0;
                document.body.scrollTop = 0;
            }

            const wasSidebarDocked = Boolean(siteHeader && siteHeader.classList.contains("nav-sidebar"));
            syncActiveNav(targetUrl);
            if (floatBagBtn) {
                floatBagBtn.style.transition = "none";
                floatBagBtn.classList.remove("is-visible");
                syncSidebarNav();
                void floatBagBtn.offsetWidth;
                floatBagBtn.style.transition = "";
            } else {
                syncSidebarNav();
            }
            if (wasSidebarDocked && siteHeader && !siteHeader.classList.contains("nav-sidebar")) {
                siteHeader.classList.add("vybe-header-settle");
                siteHeader.addEventListener("animationend", () => {
                    siteHeader.classList.remove("vybe-header-settle");
                }, { once: true });
            }
            setupReveals();

            if (typeof window.initVybePoster === "function") window.initVybePoster();
            if (typeof window.initVybeWardrobe === "function") window.initVybeWardrobe();
            if (typeof window.initVybeStory === "function") window.initVybeStory();
            if (typeof window.initVybeContact === "function") window.initVybeContact();

            if (window.goatcounter && typeof window.goatcounter.count === "function") {
                try {
                    window.goatcounter.count({ path: targetUrl.pathname + targetUrl.search });
                } catch {
                    /* ignore analytics error */
                }
            }
        }

        /* ── Apple Liquid Glass Bottom Dock Physics & Scrubbing (<= 1100px) ──────── */
        const mobDockEl = document.querySelector("#mobile-bottom-dock");
        const mobLens = mobDockEl ? mobDockEl.querySelector("#mob-dock-lens") : null;
        const dockTabs = mobDockEl ? Array.from(mobDockEl.querySelectorAll(".mob-dock-item")) : [];
        let glideTimer = 0;
        let suppressDockClickUntil = 0;
        let dragState = null;

        function getCurrentDockTarget() {
            if (!dockTabs.length) return null;
            const bagDrawer = document.querySelector("#bag-drawer");
            if (bagDrawer && bagDrawer.classList.contains("is-open")) {
                return mobDockEl.querySelector(".mob-dock-bag") || dockTabs[0];
            }
            return dockTabs.find((el) => el.classList.contains("is-active")) || dockTabs[0];
        }

        function setLensRect(leftPx, widthPx, opts = {}) {
            if (!mobLens || !mobDockEl) return;
            if (opts.instant) mobLens.classList.add("is-instant");
            else mobLens.classList.remove("is-instant");

            mobLens.style.width = `${Math.max(40, widthPx).toFixed(1)}px`;
            mobLens.style.setProperty("--lens-x", `${leftPx.toFixed(1)}px`);
            if (opts.sx != null && opts.sy != null) {
                mobLens.style.setProperty("--lens-sx", String(opts.sx));
                mobLens.style.setProperty("--lens-sy", String(opts.sy));
            } else {
                mobLens.style.removeProperty("--lens-sx");
                mobLens.style.removeProperty("--lens-sy");
            }
            if (!mobLens.classList.contains("is-ready")) {
                mobLens.classList.add("is-ready");
            }
            if (opts.instant) {
                void mobLens.offsetWidth;
                mobLens.classList.remove("is-instant");
            }
        }

        function positionLensToTab(tabEl, opts = {}) {
            if (!mobDockEl || !mobLens || !tabEl) return;
            const w = tabEl.offsetWidth;
            if (!w) return;
            const x = tabEl.offsetLeft;
            if (opts.pulseGlide) {
                mobDockEl.classList.add("is-gliding");
                window.clearTimeout(glideTimer);
                glideTimer = window.setTimeout(() => mobDockEl.classList.remove("is-gliding"), 240);
            }
            setLensRect(x, w, opts);
        }

        syncMobileDockHook = (immediate = false) => {
            if (!mobDockEl || dragState) return;
            const target = getCurrentDockTarget();
            if (!target) return;
            dockTabs.forEach((t) => t.classList.remove("is-lens-over"));
            positionLensToTab(target, { instant: immediate });
        };

        function clearPressAndScrubClasses() {
            if (!mobDockEl) return;
            mobDockEl.classList.remove("is-lifted", "is-scrubbing");
            dockTabs.forEach((t) => {
                t.classList.remove("is-pressing", "is-lens-over");
            });
        }

        function findNearestTabByClientX(clientX) {
            if (!dockTabs.length) return null;
            let bestTab = dockTabs[0];
            let bestDist = Infinity;
            for (const tab of dockTabs) {
                const r = tab.getBoundingClientRect();
                const dist = Math.abs(clientX - (r.left + r.width / 2));
                if (dist < bestDist) {
                    bestDist = dist;
                    bestTab = tab;
                }
            }
            return bestTab;
        }

        function activateDockTab(tabEl) {
            if (!tabEl) return;
            const prevTab = getCurrentDockTarget();
            const prevIdx = Math.max(0, dockTabs.indexOf(prevTab));
            const nextIdx = Math.max(0, dockTabs.indexOf(tabEl));
            const dir = nextIdx >= prevIdx ? 1 : -1;

            positionLensToTab(tabEl, { instant: false, pulseGlide: Math.abs(nextIdx - prevIdx) >= 1 });

            if (tabEl.hasAttribute("data-open-bag")) {
                if (window.VybeBag.isOpen()) {
                    if (performance.now() - bagLastOpenedAt >= 450) {
                        window.VybeBag.close();
                    }
                } else {
                    window.VybeBag.open();
                }
                return;
            }

            if (window.VybeBag.isOpen()) {
                window.VybeBag.close();
            }

            let targetUrl;
            try {
                targetUrl = new URL(tabEl.href, window.location.href);
            } catch {
                return;
            }

            if (!IS_HTTP || !isInternalPjaxTarget(targetUrl)) {
                window.location.href = targetUrl.href;
                return;
            }

            if (normalizeRoutePath(targetUrl.pathname) === normalizeRoutePath(window.location.pathname) && !targetUrl.hash) {
                try {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                } catch {
                    window.scrollTo(0, 0);
                }
                return;
            }

            dockTabs.forEach((el) => {
                if (el.tagName === "A") el.classList.toggle("is-active", el === tabEl);
            });
            navigatePjax(targetUrl, true, { fromDock: true, dir });
        }

        if (mobDockEl && mobLens && dockTabs.length) {
            window.requestAnimationFrame(() => syncMobileDockHook(true));
            window.addEventListener("resize", () => syncMobileDockHook(true), { passive: true });

            mobDockEl.addEventListener("pointerdown", (e) => {
                if (e.pointerType === "mouse" && e.button !== 0) return;
                const startTab = (e.target && e.target.closest ? e.target.closest(".mob-dock-item") : null) || findNearestTabByClientX(e.clientX);
                if (!startTab) return;

                clearPressAndScrubClasses();

                const holdTimer = window.setTimeout(() => {
                    if (!dragState || dragState.pointerId !== e.pointerId || dragState.moved) return;
                    mobDockEl.classList.add("is-lifted");
                    positionLensToTab(startTab, { instant: false });
                    startTab.classList.add("is-lens-over");
                }, 95);

                dragState = {
                    pointerId: e.pointerId,
                    startX: e.clientX,
                    startY: e.clientY,
                    lastX: e.clientX,
                    moved: false,
                    startTab,
                    hoveredTab: startTab,
                    holdTimer
                };
                mobDockEl.classList.add("is-lifted");
                startTab.classList.add("is-pressing");
            });

            window.addEventListener("pointermove", (e) => {
                if (!dragState || e.pointerId !== dragState.pointerId) return;
                const dx = e.clientX - dragState.startX;
                const dy = e.clientY - dragState.startY;
                if (!dragState.moved && (Math.abs(dx) > 10 || Math.hypot(dx, dy) > 13)) {
                    dragState.moved = true;
                    window.clearTimeout(dragState.holdTimer);
                    try {
                        mobDockEl.setPointerCapture(e.pointerId);
                    } catch {
                        /* ignore pointer capture restrictions */
                    }
                    mobDockEl.classList.add("is-scrubbing", "is-lifted");
                    dockTabs.forEach((t) => t.classList.remove("is-pressing"));
                }
                if (!dragState.moved) return;
                if (e.cancelable) e.preventDefault();

                const dockRect = mobDockEl.getBoundingClientRect();
                const sampleW = dockTabs[0].offsetWidth || (dockRect.width / 5);
                const rawLeft = e.clientX - dockRect.left - sampleW / 2;
                const minLeft = 5;
                const maxLeft = Math.max(minLeft, dockRect.width - sampleW - 5);
                let rubberLeft = rawLeft;
                if (rawLeft < minLeft) rubberLeft = minLeft - (minLeft - rawLeft) * 0.24;
                else if (rawLeft > maxLeft) rubberLeft = maxLeft + (rawLeft - maxLeft) * 0.24;

                const vx = e.clientX - dragState.lastX;
                dragState.lastX = e.clientX;
                const stretch = Math.min(0.14, Math.abs(vx) * 0.008);
                setLensRect(rubberLeft, sampleW, {
                    instant: false,
                    sx: Number((1 + stretch).toFixed(3)),
                    sy: Number((1 - stretch * 0.35).toFixed(3))
                });

                const nearest = findNearestTabByClientX(e.clientX);
                if (nearest && nearest !== dragState.hoveredTab) {
                    dragState.hoveredTab = nearest;
                    try {
                        if (navigator.vibrate) navigator.vibrate(6);
                    } catch {
                        /* ignore haptics error */
                    }
                }
                dockTabs.forEach((t) => t.classList.toggle("is-lens-over", t === dragState.hoveredTab));
            });

            const finishDockPointer = (e, cancelled) => {
                if (!dragState || e.pointerId !== dragState.pointerId) return;
                window.clearTimeout(dragState.holdTimer);
                const finalState = dragState;
                dragState = null;
                try {
                    if (mobDockEl.hasPointerCapture(e.pointerId)) mobDockEl.releasePointerCapture(e.pointerId);
                } catch {
                    /* ignore */
                }
                clearPressAndScrubClasses();

                if (cancelled) {
                    syncMobileDockHook(false);
                    if (!finalState.moved && finalState.startTab) {
                        suppressDockClickUntil = Date.now() + 500;
                        activateDockTab(finalState.startTab);
                    }
                    return;
                }
                suppressDockClickUntil = Date.now() + 500;
                const dest = finalState.moved ? (finalState.hoveredTab || finalState.startTab) : finalState.startTab;
                activateDockTab(dest);
            };

            window.addEventListener("pointerup", (e) => finishDockPointer(e, false));
            window.addEventListener("pointercancel", (e) => finishDockPointer(e, true));

            mobDockEl.addEventListener("click", (e) => {
                const tabEl = e.target && e.target.closest ? e.target.closest(".mob-dock-item") : null;
                if (!tabEl) return;
                e.preventDefault();
                e.stopPropagation();
                if (Date.now() < suppressDockClickUntil) return;
                activateDockTab(tabEl);
            });
        }

        if (IS_HTTP) {
            const prefetchAnchor = (e) => {
                const anchor = e.target && e.target.closest ? e.target.closest("a[href]") : null;
                if (!anchor || isSpecialAttr(anchor.getAttribute("href"))) return;
                try {
                    const url = new URL(anchor.href, window.location.href);
                    if (isInternalPjaxTarget(url)) fetchRouteHtml(url.href).catch(() => {});
                } catch {
                    /* ignore */
                }
            };
            const siteHeader = document.querySelector(".site-header");
            if (siteHeader) siteHeader.addEventListener("pointerenter", prefetchAnchor, true);
            document.addEventListener("pointerdown", prefetchAnchor, true);

            document.addEventListener("click", (e) => {
                if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                const anchor = e.target && e.target.closest ? e.target.closest("a[href]") : null;
                if (!anchor || anchor.closest("#mobile-bottom-dock")) return;
                if (anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
                const rawHref = anchor.getAttribute("href");
                if (isSpecialAttr(rawHref)) return;

                let targetUrl;
                try {
                    targetUrl = new URL(anchor.href, window.location.href);
                } catch {
                    return;
                }
                if (!isInternalPjaxTarget(targetUrl)) return;

                /* Same-document route or hash click avoids tearing down main */
                if (
                    normalizeRoutePath(targetUrl.pathname) === normalizeRoutePath(window.location.pathname) &&
                    targetUrl.search === window.location.search
                ) {
                    if (targetUrl.hash) return;
                    e.preventDefault();
                    try {
                        window.scrollTo({ top: 0, behavior: "smooth" });
                    } catch {
                        window.scrollTo(0, 0);
                    }
                    return;
                }

                e.preventDefault();
                navigatePjax(targetUrl, true);
            });

            window.addEventListener("popstate", () => {
                try {
                    const url = new URL(window.location.href);
                    if (!isInternalPjaxTarget(url)) return;
                    const nextIdentity = routeCacheKey(url.href) + url.search;
                    if (nextIdentity === activeRouteIdentity) {
                        if (url.hash) {
                            const hashTarget = document.getElementById(decodeURIComponent(url.hash.slice(1)));
                            if (hashTarget) hashTarget.scrollIntoView({ behavior: "instant" });
                        } else {
                            fastScrollToTop(140);
                        }
                        return;
                    }
                    navigatePjax(url, false);
                } catch {
                    /* ignore */
                }
            });

            let preloadTriggered = false;
            const bootPreloadOnce = () => {
                if (preloadTriggered) return;
                preloadTriggered = true;
                startEagerPreload();
            };
            /* Begin dynamic background preloading immediately once visible initial images settle (or within 250ms) */
            const visibleImgs = Array.from(document.querySelectorAll("main img[src]")).filter((img) => {
                const s = img.getAttribute("src") || "";
                return s && !s.startsWith("data:") && !img.complete;
            });
            if (!visibleImgs.length) {
                window.setTimeout(bootPreloadOnce, 40);
            } else {
                Promise.all(
                    visibleImgs.slice(0, 8).map((img) => new Promise((res) => {
                        img.addEventListener("load", res, { once: true });
                        img.addEventListener("error", res, { once: true });
                    }))
                ).then(bootPreloadOnce);
                window.setTimeout(bootPreloadOnce, 250);
            }
        }
    });
})();
