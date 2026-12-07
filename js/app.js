/* VYBE Shared App State — Bag, QR Checkout, Base Path, ₹1 Pass Trigger & Multi-Wave Spacebar Hearts */
(function () {
    const STORAGE_KEY = "vybe_bag_v1";
    const BASE = document.documentElement.dataset.base || "";

    /* Clean URL bar if opened via /index.html on web host */
    if (window.location.protocol.startsWith("http") && /\/index\.html$/i.test(window.location.pathname)) {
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
        return "₹" + Number(num).toLocaleString("en-IN");
    }

    function getItemById(id) {
        return (window.VYBE_CATALOG || []).find((x) => x.id === id) || null;
    }

    /* Whip-fast scroll to top bypassing CSS smooth lag */
    function fastScrollToTop() {
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const startY = window.scrollY;
        if (reduced || startY <= 4) {
            window.scrollTo({ top: 0, behavior: "instant" });
            return;
        }
        const duration = 120;
        const startTime = performance.now();
        function step(now) {
            const t = Math.min(1, (now - startTime) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            window.scrollTo({ top: Math.round(startY * (1 - eased)), behavior: "instant" });
            if (t < 1) window.requestAnimationFrame(step);
        }
        window.requestAnimationFrame(step);
    }

    /* Toast feedback */
    let toastTimer = null;
    function showToast(msg) {
        let el = document.querySelector("#vybe-toast");
        if (!el) {
            el = document.createElement("div");
            el.id = "vybe-toast";
            el.className = "vybe-toast";
            el.setAttribute("role", "status");
            el.setAttribute("aria-live", "polite");
            document.body.appendChild(el);
        }
        el.textContent = msg;
        el.classList.add("is-visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => el.classList.remove("is-visible"), 2200);
    }

    /* Single heart wave helper with optional emitter origin (%) */
    function spawnHeartWave(count, durationSec, minDist, maxDist, originX = 50, originY = 50) {
        const burst = document.createElement("div");
        const heartColors = ["#FF3274", "#FF7649", "#B757C2", "#6739C0", "#ff8ab8", "#f0eeee"];
        burst.className = "heart-burst";

        for (let i = 0; i < count; i += 1) {
            const heart = document.createElement("span");
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.48;
            const distance = minDist + Math.random() * (maxDist - minDist);
            heart.className = "heart-particle";
            heart.textContent = "♥";
            heart.style.setProperty("--origin-x", `${originX + (Math.random() - 0.5) * 10}%`);
            heart.style.setProperty("--origin-y", `${originY + (Math.random() - 0.5) * 10}%`);
            heart.style.setProperty("--heart-color", heartColors[i % heartColors.length]);
            heart.style.setProperty("--heart-size", `${14 + Math.random() * 30}px`);
            heart.style.setProperty("--heart-x", `${Math.cos(angle) * distance}px`);
            heart.style.setProperty("--heart-y", `${Math.sin(angle) * distance}px`);
            heart.style.setProperty("--heart-rotate", `${-180 + Math.random() * 360}deg`);
            heart.style.setProperty("--heart-dur", `${durationSec}s`);
            heart.style.animationDelay = `${Math.random() * 0.14}s`;
            burst.appendChild(heart);
        }

        document.body.appendChild(burst);
        window.setTimeout(() => burst.remove(), Math.round((durationSec + 0.4) * 1000));
    }

    /* Dopamine multi-wave celebration: Wave 1 hyper-fast -> Wave 4 dreamy slow cascade */
    function launchMultiWaveHearts() {
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) {
            spawnHeartWave(16, 0.5, 100, 340);
            return;
        }
        spawnHeartWave(75, 0.65, 90, 680, 50, 52);
        window.setTimeout(() => {
            spawnHeartWave(38, 1.15, 120, 740, 32, 56);
            spawnHeartWave(38, 1.15, 120, 740, 68, 56);
        }, 160);
        window.setTimeout(() => spawnHeartWave(68, 1.8, 140, 820, 50, 48), 440);
        window.setTimeout(() => spawnHeartWave(58, 2.65, 150, 860, 50, 44), 780);
    }

    /* Public Bag API */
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
            showToast(`added "${item.name}" to your vybe bag`);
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
        open() {
            const drawer = document.querySelector("#bag-drawer");
            const backdrop = document.querySelector("#bag-backdrop");
            if (!drawer || !backdrop) return;
            drawer.classList.add("is-open");
            backdrop.classList.add("is-open");
            drawer.setAttribute("aria-hidden", "false");
            renderBagUI();
        },
        close() {
            const drawer = document.querySelector("#bag-drawer");
            const backdrop = document.querySelector("#bag-backdrop");
            if (!drawer || !backdrop) return;
            drawer.classList.remove("is-open");
            backdrop.classList.remove("is-open");
            drawer.setAttribute("aria-hidden", "true");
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
                                    <p><strong>scan to pay with any upi app</strong></p>
                                    <img src="${BASE}images/qr-upi.jpg" alt="Shubham Sharma UPI QR code for checkout">
                                    <p>Shubham Sharma · GPay / PhonePe / Paytm</p>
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
            document.querySelector("#bag-backdrop").addEventListener("click", () => window.VybeBag.close());

            const checkoutForm = document.querySelector("#checkout-form");
            const placeBtn = document.querySelector("#place-order-btn");
            const errBox = document.querySelector("#checkout-error");
            const confirmedCard = document.querySelector("#order-confirmed-card");

            checkoutForm.addEventListener("submit", (e) => {
                e.preventDefault();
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

                placeBtn.disabled = true;
                placeBtn.textContent = "verifying upi confirmation...";

                window.setTimeout(() => {
                    const orderId = "VYBE-" + Math.floor(1000 + Math.random() * 9000);
                    document.querySelector("#order-ref-line").textContent = `order ${orderId} · booked for ${name.toLowerCase()}`;
                    document.querySelector("#bag-active-state").hidden = true;
                    confirmedCard.classList.add("is-visible");
                    launchMultiWaveHearts();
                    saveBag([]);
                    updateHeaderCounts(0);
                    placeBtn.disabled = false;
                    placeBtn.textContent = "i've paid · place order";
                    checkoutForm.reset();
                }, 1250);
            });

            document.querySelector("#order-done-btn").addEventListener("click", () => {
                confirmedCard.classList.remove("is-visible");
                window.VybeBag.close();
                renderBagUI();
            });
        }

        /* ₹1 Launch Pass Celebration Modal triggered by bottom-left VyBE footer logo */
        if (!document.querySelector("#vybe-pass-modal")) {
            const modal = document.createElement("div");
            modal.className = "pass-modal-backdrop";
            modal.id = "vybe-pass-modal";
            modal.setAttribute("role", "dialog");
            modal.setAttribute("aria-modal", "true");
            modal.setAttribute("aria-labelledby", "pass-modal-title");
            modal.innerHTML = `
                <div class="pass-modal-card">
                    <p class="section-label">secret vybe pass unlocked</p>
                    <h2 id="pass-modal-title" style="font-size:30px; text-transform:lowercase;">rent any look today for</h2>
                    <div class="pass-price-pop">₹1</div>
                    <p style="color:#c8c4c4; font-size:15px; margin:0 0 22px;">
                        add any occasion kit, upper, lower, or accessory to your bag — your launch pass auto-applies at checkout.
                    </p>
                    <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
                        <a class="btn-primary" href="${BASE}wardrobe/">shop wardrobe now →</a>
                        <button class="btn-ghost" type="button" id="close-pass-modal">nice!</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);

            modal.addEventListener("click", (e) => {
                if (e.target === modal || e.target.id === "close-pass-modal") {
                    modal.classList.remove("is-open");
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

            row.innerHTML = `
                <div class="bag-item-thumb">${thumb}</div>
                <div class="bag-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.gender} · ${formatInr(item.price)}/day</p>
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

        const payable = 1;
        const discount = Math.max(0, subtotal - payable);
        document.querySelector("#bag-subtotal").textContent = formatInr(subtotal);
        document.querySelector("#bag-discount").textContent = "-" + formatInr(discount);
        document.querySelector("#bag-total").textContent = formatInr(payable);
    }

    document.addEventListener("DOMContentLoaded", () => {
        injectSharedModals();
        renderBagUI();

        document.querySelectorAll("[data-open-bag]").forEach((btn) => {
            btn.addEventListener("click", () => window.VybeBag.open());
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                window.VybeBag.close();
                const passModal = document.querySelector("#vybe-pass-modal");
                if (passModal) passModal.classList.remove("is-open");
                return;
            }
            /* Spacebar replays the multi-wave heart burst + fast scroll to top when not typing */
            if (e.code === "Space" && !e.ctrlKey && !e.metaKey && !e.altKey) {
                const tag = document.activeElement ? document.activeElement.tagName : "";
                if (!["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(tag)) {
                    e.preventDefault();
                    launchMultiWaveHearts();
                    fastScrollToTop();
                }
            }
        });

        /* Mobile menu toggle */
        const menuToggle = document.querySelector("#menu-toggle");
        const siteNav = document.querySelector("#site-nav");
        if (menuToggle && siteNav) {
            menuToggle.addEventListener("click", () => {
                const open = siteNav.classList.toggle("is-open");
                menuToggle.setAttribute("aria-expanded", String(open));
            });
        }

        /* Scroll reveal */
        const reveals = document.querySelectorAll(".reveal-unit");
        if (reveals.length && "IntersectionObserver" in window) {
            const obs = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-revealed");
                        obs.unobserve(entry.target);
                    }
                });
            }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
            reveals.forEach((el) => obs.observe(el));
        } else {
            reveals.forEach((el) => el.classList.add("is-revealed"));
        }

        /* Back to top */
        const backToTop = document.querySelector("#back-to-top");
        if (backToTop) {
            backToTop.addEventListener("click", (e) => {
                e.preventDefault();
                fastScrollToTop();
            });
        }

        /* Made w/ love multi-wave hearts + fast scroll */
        const loveBtn = document.querySelector("#love-easter-egg");
        if (loveBtn) {
            loveBtn.addEventListener("click", () => {
                loveBtn.blur();
                launchMultiWaveHearts();
                fastScrollToTop();
            });
        }

        /* Footer VyBE logo ₹1 pass animation */
        const passBtn = document.querySelector("#vybe-pass-trigger");
        if (passBtn) {
            passBtn.addEventListener("click", () => {
                const modal = document.querySelector("#vybe-pass-modal");
                if (modal) modal.classList.add("is-open");
                spawnHeartWave(32, 1.0, 120, 520, 50, 55);
            });
        }
    });
})();
