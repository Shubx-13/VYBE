/* VYBE Interactive Poster Stage Controls (Idempotent for PJAX instant nav) */
window.initVybePoster = function () {
    const stepButtons = document.querySelectorAll(".way-step-btn");
    const stepCaption = document.querySelector("#way-live-caption");
    if (!stepButtons.length || !stepCaption) return;

    const stepDescriptions = {
        discover: "01 · discover — explore 100+ looks curated by moment",
        rent: "02 · rent — book outfits & accessories for the day you need",
        wear: "03 · wear — own the moment without cluttering your closet",
        return: "04 · return — easy doorstep pickup once the night ends",
        repeat: "05 · repeat — fresh looks for every next memory"
    };

    stepButtons.forEach((btn) => {
        if (btn.dataset.vybeBound) return;
        btn.dataset.vybeBound = "1";
        const update = () => {
            stepButtons.forEach((b) => b.classList.remove("is-active"));
            btn.classList.add("is-active");
            stepCaption.textContent = stepDescriptions[btn.dataset.step] || "";
        };
        btn.addEventListener("mouseenter", update);
        btn.addEventListener("click", update);
        btn.addEventListener("focus", update);
    });
};

document.addEventListener("DOMContentLoaded", window.initVybePoster);
