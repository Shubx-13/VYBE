/* VYBE Wardrobe Explorer — Occasion, Gender & Category Filters */
document.addEventListener("DOMContentLoaded", () => {
    const gridEl = document.querySelector("#catalog-grid");
    if (!gridEl || !window.VYBE_CATALOG) return;

    const BASE = document.documentElement.dataset.base || "";
    const params = new URLSearchParams(window.location.search);
    const validOccasions = new Set(["all", "dinner-date", "concert", "party", "long-trip", "night-out"]);

    const state = {
        occasion: validOccasions.has(params.get("occasion")) ? params.get("occasion") : "all",
        gender: params.get("gender") === "men" ? "men" : (params.get("gender") === "women" ? "women" : "all"),
        category: "all",
        query: ""
    };

    const occBtns = document.querySelectorAll("[data-occasion]");
    const genderBtns = document.querySelectorAll("[data-gender]");
    const catBtns = document.querySelectorAll("[data-category]");
    const searchInput = document.querySelector("#wardrobe-search");
    const countLabel = document.querySelector("#results-count");
    const occasionNote = document.querySelector("#occasion-tagline");

    function formatInr(n) {
        return "₹" + Number(n).toLocaleString("en-IN");
    }

    function getOccasionMeta(id) {
        return (window.VYBE_OCCASIONS || []).find((o) => o.id === id);
    }

    function syncActiveChips() {
        occBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.occasion === state.occasion));
        genderBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.gender === state.gender));
        catBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.category === state.category));
    }

    function renderGrid() {
        const q = state.query.trim().toLowerCase();
        const filtered = window.VYBE_CATALOG.filter((item) => {
            if (state.occasion !== "all" && item.occasion !== state.occasion) return false;
            if (state.gender !== "all" && item.gender !== state.gender) return false;
            if (state.category !== "all" && item.category !== state.category) return false;
            if (q && !(item.name + " " + item.desc + " " + item.category).toLowerCase().includes(q)) return false;
            return true;
        });

        filtered.sort((a, b) => {
            if (a.gender !== b.gender) return a.gender === "women" ? -1 : 1;
            if (a.category === "full-kits" && b.category !== "full-kits") return -1;
            if (b.category === "full-kits" && a.category !== "full-kits") return 1;
            return 0;
        });

        const occMeta = getOccasionMeta(state.occasion);
        if (occasionNote) {
            occasionNote.textContent = occMeta
                ? `${occMeta.label} — ${occMeta.tagline}`
                : "all 5 moments · women's featured looks + men's collection";
        }
        if (countLabel) {
            countLabel.textContent = `showing ${filtered.length} ${filtered.length === 1 ? "piece" : "pieces"}`;
        }

        if (filtered.length === 0) {
            gridEl.innerHTML = `<div class="card-panel" style="grid-column: 1 / -1; text-align:center;">
                <p>no items matched that filter combination.</p>
                <button class="btn-ghost" type="button" id="reset-filters-btn">reset filters</button>
            </div>`;
            const resetBtn = document.querySelector("#reset-filters-btn");
            if (resetBtn) {
                resetBtn.addEventListener("click", () => {
                    state.occasion = "all";
                    state.gender = "all";
                    state.category = "all";
                    state.query = "";
                    if (searchInput) searchInput.value = "";
                    syncActiveChips();
                    renderGrid();
                });
            }
            return;
        }

        gridEl.innerHTML = "";
        filtered.forEach((item) => {
            const meta = getOccasionMeta(item.occasion);
            const accentColor = item.accent || (meta ? meta.color : "#FF3274");
            const card = document.createElement("article");
            card.className = "product-card";
            card.style.setProperty("--moment-color", accentColor);

            let mediaHtml = "";
            if (item.image && item.isCutout) {
                mediaHtml = `<div class="spotlight-stage"><img class="spotlight-cutout" src="${BASE}${item.image}" alt="${item.name}" loading="lazy" decoding="async"></div>`;
            } else if (item.image) {
                mediaHtml = `<img src="${BASE}${item.image}" alt="${item.name}" loading="lazy" decoding="async">`;
            } else {
                mediaHtml = `<div class="product-svg-stage">${window.renderGarmentSvg(item.art, accentColor)}</div>`;
            }

            card.innerHTML = `
                <div class="product-media">
                    ${mediaHtml}
                    <div class="product-badges">
                        <span class="badge-tag ${item.gender === "women" ? "badge-gender-w" : "badge-gender-m"}">${item.gender}</span>
                        <span class="badge-tag">${item.category.replace("-", " ")}</span>
                    </div>
                </div>
                <div class="product-body">
                    <span class="product-occasion-line" style="color:${accentColor}">${meta ? meta.label : item.occasion}</span>
                    <h3 class="product-title">${item.name}</h3>
                    <p class="product-desc">${item.desc}</p>
                    <div class="product-footer">
                        <span class="product-price">${formatInr(item.price)} <small>/ day</small></span>
                        <button class="add-bag-btn" type="button" data-add-id="${item.id}">+ add to bag</button>
                    </div>
                </div>
            `;

            const addBtn = card.querySelector("[data-add-id]");
            addBtn.addEventListener("click", () => {
                window.VybeBag.add(item.id);
                addBtn.classList.add("is-added");
                addBtn.textContent = "added ✓";
                window.setTimeout(() => {
                    addBtn.classList.remove("is-added");
                    addBtn.textContent = "+ add to bag";
                }, 1100);
            });

            gridEl.appendChild(card);
        });
    }

    occBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            state.occasion = btn.dataset.occasion;
            syncActiveChips();
            renderGrid();
        });
    });

    genderBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            state.gender = btn.dataset.gender;
            syncActiveChips();
            renderGrid();
        });
    });

    catBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            state.category = btn.dataset.category;
            syncActiveChips();
            renderGrid();
        });
    });

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            state.query = searchInput.value;
            renderGrid();
        });
    }

    syncActiveChips();
    renderGrid();
});
