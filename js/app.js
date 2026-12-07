/* VYBE Shared App State — Bag, Launch Discount Checkout (QR -> 30th Feb), Nav & Heart Easter Egg */
(function () {
    const STORAGE_KEY = "vybe_bag_v1";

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
            const next = bag.filter((b) => b.qty > 0);
            saveBag(next);
            renderBagUI();
        },
        remove(id) {
            const next = loadBag().filter((b) => b.id !== id);
            saveBag(next);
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

    function injectBagDrawer() {
        if (document.querySelector("#bag-drawer")) return;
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
                        <p><a class="btn-primary" href="wardrobe.html">explore wardrobe →</a></p>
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
                                <img src="images/qr-upi.jpg" alt="Shubham Sharma UPI QR code for checkout">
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
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") window.VybeBag.close();
        });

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
                launchHeartBurst();
                saveBag([]);
                updateHeaderCounts(0);
                placeBtn.disabled = false;
                placeBtn.textContent = "i've paid · place order";
                checkoutForm.reset();
            }, 1300);
        });

        document.querySelector("#order-done-btn").addEventListener("click", () => {
            confirmedCard.classList.remove("is-visible");
            window.VybeBag.close();
            renderBagUI();
        });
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
                ? `<img src="${item.image}" alt="${item.name}">`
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

    /* Resume-inspired 38-heart burst easter egg */
    function launchHeartBurst() {
        const burst = document.createElement("div");
        const heartColors = ["#ff684b", "#ff9770", "#f0eeee", "#f2a7a1", "#f14a7d"];
        burst.className = "heart-burst";

        for (let i = 0; i < 38; i += 1) {
            const heart = document.createElement("span");
            const angle = (Math.PI * 2 * i) / 38 + (Math.random() - 0.5) * 0.35;
            const distance = 140 + Math.random() * 680;
            heart.className = "heart-particle";
            heart.textContent = "♥";
            heart.style.setProperty("--heart-color", heartColors[i % heartColors.length]);
            heart.style.setProperty("--heart-size", `${14 + Math.random() * 26}px`);
            heart.style.setProperty("--heart-x", `${Math.cos(angle) * distance}px`);
            heart.style.setProperty("--heart-y", `${Math.sin(angle) * distance}px`);
            heart.style.setProperty("--heart-rotate", `${-180 + Math.random() * 360}deg`);
            heart.style.animationDelay = `${Math.random() * 0.13}s`;
            burst.appendChild(heart);
        }

        document.body.appendChild(burst);
        window.setTimeout(() => burst.remove(), 1600);
    }

    document.addEventListener("DOMContentLoaded", () => {
        injectBagDrawer();
        renderBagUI();

        document.querySelectorAll("[data-open-bag]").forEach((btn) => {
            btn.addEventListener("click", () => window.VybeBag.open());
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

        /* Back to top & Resume love-easter-egg */
        const backToTop = document.querySelector("#back-to-top");
        if (backToTop) {
            backToTop.addEventListener("click", (e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        const loveBtn = document.querySelector("#love-easter-egg");
        if (loveBtn) {
            loveBtn.addEventListener("click", () => {
                launchHeartBurst();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        /* Silent background visitor analytics (GoatCounter) on live GitHub Pages */
        if (window.location.hostname.endsWith("github.io")) {
            const gc = document.createElement("script");
            gc.async = true;
            gc.dataset.goatcounter = "https://vybe-shub.goatcounter.com/count";
            gc.src = "https://gc.zgo.at/count.js";
            document.head.appendChild(gc);
        }
    });
})();
