/* VYBE Wardrobe Explorer — 100% Women's Occasion & Category Filters (Dynamic Downward Loader + PJAX) */
window.initVybeWardrobe = function () {
    const gridEl = document.querySelector("#catalog-grid");
    if (!gridEl || !window.VYBE_CATALOG) return;
    if (gridEl.dataset.vybeBound) return;
    gridEl.dataset.vybeBound = "1";

    const ROOT = window.VYBE_ROOT || document.documentElement.dataset.base || "";
    const params = new URLSearchParams(window.location.search);
    const validOccasions = new Set(["all", "dinner-date", "concert", "party", "long-trip", "night-out"]);
    const BLANK_PX = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

    const state = {
        occasion: validOccasions.has(params.get("occasion")) ? params.get("occasion") : "all",
        category: "all",
        query: ""
    };

    const occBtns = document.querySelectorAll("[data-occasion]");
    const catBtns = document.querySelectorAll("[data-category]");
    const searchInput = document.querySelector("#wardrobe-search");
    const countLabel = document.querySelector("#results-count");
    const occasionNote = document.querySelector("#occasion-tagline");

    let activeRenderGen = 0;
    let activeIo = null;
    let activeRafId = 0;
    let activeSweepTimer = 0;

    function formatInr(n) {
        return "₹" + Number(n).toLocaleString("en-IN");
    }

    function getOccasionMeta(id) {
        return (window.VYBE_OCCASIONS || []).find((o) => o.id === id);
    }

    function toAbsUrl(relOrAbs) {
        if (!relOrAbs) return "";
        try {
            return new URL(relOrAbs, window.location.href).href;
        } catch {
            return relOrAbs;
        }
    }

    function syncActiveChips() {
        occBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.occasion === state.occasion));
        catBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.category === state.category));
    }

    function cleanupDynamicTasks() {
        activeRenderGen += 1;
        if (activeIo) {
            activeIo.disconnect();
            activeIo = null;
        }
        if (activeRafId) {
            window.cancelAnimationFrame(activeRafId);
            activeRafId = 0;
        }
        if (activeSweepTimer) {
            window.clearTimeout(activeSweepTimer);
            activeSweepTimer = 0;
        }
    }

    function hydrateDynamicImage(imgEl, mediaEl, prioritize = false) {
        if (!imgEl || !imgEl.dataset.dynSrc || imgEl.dataset.dynState) return Promise.resolve();
        const url = imgEl.dataset.dynSrc;
        imgEl.dataset.dynState = "loading";

        return new Promise((resolve) => {
            const onDone = () => {
                imgEl.dataset.dynState = "done";
                if (mediaEl) mediaEl.classList.remove("is-img-pending");
                imgEl.classList.add("is-dyn-ready");
                resolve();
            };

            const attachDom = () => {
                imgEl.addEventListener("load", onDone, { once: true });
                imgEl.addEventListener("error", onDone, { once: true });
                if (prioritize) imgEl.setAttribute("fetchpriority", "high");
                imgEl.src = url;
                if (imgEl.complete) onDone();
            };

            if (prioritize && window.VybePreloader) {
                window.VybePreloader.prioritize([url]);
            }
            attachDom();
        });
    }

    function buildProductCard(item, idx, absImgUrl, preloaded) {
        const meta = getOccasionMeta(item.occasion);
        const accentColor = item.accent || (meta ? meta.color : "#FF3274");
        const card = document.createElement("article");
        card.className = "product-card";
        card.style.setProperty("--moment-color", accentColor);

        const immediate = idx < 16 || preloaded;
        let mediaHtml = "";
        if (item.image && item.isCutout) {
            mediaHtml = `<div class="spotlight-stage"><img class="spotlight-cutout" src="${absImgUrl}" alt="${item.name}" fetchpriority="high"></div>`;
        } else if (item.image && immediate) {
            const prio = idx < 16 ? ' fetchpriority="high"' : "";
            mediaHtml = `<img class="product-photo" src="${absImgUrl}" alt="${item.name}"${prio}>`;
        } else if (item.image) {
            mediaHtml = `<img class="product-photo is-dyn-img" src="${BLANK_PX}" data-dyn-src="${absImgUrl}" alt="${item.name}" decoding="async">`;
        } else {
            mediaHtml = `<div class="product-svg-stage">${window.renderGarmentSvg(item.art, accentColor)}</div>`;
        }

        const catLabel = item.category === "uppers" ? "dresses & tops" : item.category.replace("-", " ");
        const mediaPendingClass = (item.image && !immediate && !item.isCutout) ? " is-img-pending" : "";

        card.innerHTML = `
            <div class="product-media${mediaPendingClass}">
                ${mediaHtml}
                <div class="product-badges">
                    <span class="badge-tag">${catLabel}</span>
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

        return card;
    }

    function renderGrid() {
        cleanupDynamicTasks();
        const gen = activeRenderGen;

        const q = state.query.trim().toLowerCase();
        const filtered = window.VYBE_CATALOG.filter((item) => {
            if (state.occasion !== "all" && item.occasion !== state.occasion) return false;
            if (state.category !== "all" && item.category !== state.category) return false;
            if (q && !(item.name + " " + item.desc + " " + item.category).toLowerCase().includes(q)) return false;
            return true;
        });

        filtered.sort((a, b) => {
            const aHasPhoto = a.image ? 1 : 0;
            const bHasPhoto = b.image ? 1 : 0;
            if (aHasPhoto !== bHasPhoto) return bHasPhoto - aHasPhoto;
            if (a.isCutout && !b.isCutout) return -1;
            if (!a.isCutout && b.isCutout) return 1;
            if (a.category === "full-kits" && b.category !== "full-kits") return -1;
            if (b.category === "full-kits" && a.category !== "full-kits") return 1;
            return 0;
        });

        const occMeta = getOccasionMeta(state.occasion);
        if (occasionNote) {
            occasionNote.textContent = occMeta
                ? `${occMeta.label} — ${occMeta.tagline}`
                : "all 5 moments · curated women's wardrobe";
        }
        if (countLabel) {
            countLabel.textContent = `showing ${filtered.length} ${filtered.length === 1 ? "look" : "looks"}`;
        }

        if (filtered.length === 0) {
            gridEl.innerHTML = `<div class="card-panel" style="grid-column: 1 / -1; text-align:center;">
                <p>no looks matched that filter combination.</p>
                <button class="btn-ghost" type="button" id="reset-filters-btn">reset filters</button>
            </div>`;
            const resetBtn = document.querySelector("#reset-filters-btn");
            if (resetBtn) {
                resetBtn.addEventListener("click", () => {
                    state.occasion = "all";
                    state.category = "all";
                    state.query = "";
                    if (searchInput) searchInput.value = "";
                    syncActiveChips();
                    renderGrid();
                });
            }
            return;
        }

        const preloader = window.VybePreloader;
        const firstCount = Math.min(16, filtered.length);
        const pendingQueue = [];
        const allFilteredAbsUrls = [];

        if ("IntersectionObserver" in window) {
            activeIo = new IntersectionObserver((entries) => {
                if (gen !== activeRenderGen) return;
                const boostUrls = [];
                for (let i = 0; i < entries.length; i += 1) {
                    const entry = entries[i];
                    if (!entry.isIntersecting) continue;
                    const card = entry.target;
                    const imgEl = card.querySelector("img[data-dyn-src]");
                    const mediaEl = card.querySelector(".product-media");
                    if (imgEl && !imgEl.dataset.dynState) {
                        boostUrls.push(imgEl.dataset.dynSrc);
                        hydrateDynamicImage(imgEl, mediaEl, true);
                    }
                    if (activeIo) activeIo.unobserve(card);
                }
                if (boostUrls.length && window.VybePreloader) {
                    window.VybePreloader.prioritize(boostUrls);
                }
            }, { rootMargin: "1200px 0px 2400px 0px", threshold: 0.01 });
        }

        /* Mount top 16 cards immediately for instant first frame */
        const firstFrag = document.createDocumentFragment();
        for (let i = 0; i < firstCount; i += 1) {
            const item = filtered[i];
            const absUrl = item.image ? toAbsUrl(ROOT + item.image) : "";
            if (absUrl) allFilteredAbsUrls.push(absUrl);
            const preloaded = Boolean(absUrl && preloader && preloader.isReady(absUrl));
            firstFrag.appendChild(buildProductCard(item, i, absUrl, preloaded));
        }
        gridEl.innerHTML = "";
        gridEl.appendChild(firstFrag);

        /* Progressive chunked DOM mount + continuous downward dynamic hydration for remaining cards */
        let idxCursor = firstCount;
        const CHUNK_SIZE = 28;

        const startDownwardSweep = () => {
            if (gen !== activeRenderGen || !pendingQueue.length) return;
            let sweepCursor = 0;
            const CONCURRENCY = 6;
            const runWorker = async () => {
                while (gen === activeRenderGen && gridEl.isConnected && sweepCursor < pendingQueue.length) {
                    const item = pendingQueue[sweepCursor++];
                    if (!item.img.dataset.dynState) {
                        await hydrateDynamicImage(item.img, item.media, false);
                    }
                }
            };
            const workerCount = Math.min(CONCURRENCY, pendingQueue.length);
            for (let w = 0; w < workerCount; w += 1) runWorker();
        };

        const appendChunk = () => {
            if (gen !== activeRenderGen || !gridEl.isConnected) {
                cleanupDynamicTasks();
                return;
            }
            const end = Math.min(filtered.length, idxCursor + CHUNK_SIZE);
            const chunkFrag = document.createDocumentFragment();

            for (let i = idxCursor; i < end; i += 1) {
                const item = filtered[i];
                const absUrl = item.image ? toAbsUrl(ROOT + item.image) : "";
                if (absUrl) allFilteredAbsUrls.push(absUrl);
                const preloaded = Boolean(absUrl && preloader && preloader.isReady(absUrl));
                const card = buildProductCard(item, i, absUrl, preloaded);
                chunkFrag.appendChild(card);

                const dynImg = card.querySelector("img[data-dyn-src]");
                const mediaEl = card.querySelector(".product-media");
                if (dynImg) {
                    pendingQueue.push({ card, img: dynImg, media: mediaEl });
                    if (activeIo) activeIo.observe(card);
                }
            }

            gridEl.appendChild(chunkFrag);
            idxCursor = end;

            if (idxCursor < filtered.length) {
                activeRafId = window.requestAnimationFrame(appendChunk);
            } else {
                activeRafId = 0;
                if (window.VybePreloader && allFilteredAbsUrls.length) {
                    window.VybePreloader.prioritize(allFilteredAbsUrls);
                }
                activeSweepTimer = window.setTimeout(startDownwardSweep, 50);
            }
        };

        if (idxCursor < filtered.length) {
            activeRafId = window.requestAnimationFrame(appendChunk);
        }
    }

    occBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            state.occasion = btn.dataset.occasion;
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
};

document.addEventListener("DOMContentLoaded", window.initVybeWardrobe);
