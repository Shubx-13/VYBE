/* VYBE Interactive Poster Stage Controls */
document.addEventListener("DOMContentLoaded", () => {
    const stage = document.querySelector("#poster-stage");
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Subtle desktop mouse parallax across poster layers */
    if (stage && !reducedMotion) {
        stage.addEventListener("mousemove", (e) => {
            const rect = stage.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
            stage.style.setProperty("--px", nx.toFixed(3));
            stage.style.setProperty("--py", ny.toFixed(3));
        });
        stage.addEventListener("mouseleave", () => {
            stage.style.setProperty("--px", "0");
            stage.style.setProperty("--py", "0");
        });
    }

    /* Click-to-flip Manifesto ("FASHION SHOULD MOVE WITH YOU...") */
    const flipBtn = document.querySelector("#poster-flip-quote");
    if (flipBtn) {
        flipBtn.addEventListener("click", () => {
            const flipped = flipBtn.classList.toggle("is-flipped");
            flipBtn.setAttribute("aria-pressed", String(flipped));
        });
    }

    /* Interactive THE VYBE WAY 5-step circles */
    const stepButtons = document.querySelectorAll(".way-step-btn");
    const stepCaption = document.querySelector("#way-live-caption");
    const stepDescriptions = {
        discover: "01 · discover — explore 45+ looks curated by moment",
        rent: "02 · rent — book outfits & accessories for the day you need",
        wear: "03 · wear — own the moment without cluttering your closet",
        return: "04 · return — easy doorstep pickup once the night ends",
        repeat: "05 · repeat — fresh looks for every next memory"
    };

    if (stepButtons.length && stepCaption) {
        stepButtons.forEach((btn) => {
            const update = () => {
                stepButtons.forEach((b) => b.classList.remove("is-active"));
                btn.classList.add("is-active");
                stepCaption.textContent = stepDescriptions[btn.dataset.step] || "";
            };
            btn.addEventListener("mouseenter", update);
            btn.addEventListener("click", update);
            btn.addEventListener("focus", update);
        });
    }
});
