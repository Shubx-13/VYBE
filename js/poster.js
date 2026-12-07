/* VYBE Interactive Poster Stage Controls */
document.addEventListener("DOMContentLoaded", () => {
    /* Interactive THE VYBE WAY 5-step circles */
    const stepButtons = document.querySelectorAll(".way-step-btn");
    const stepCaption = document.querySelector("#way-live-caption");
    const stepDescriptions = {
        discover: "01 · discover — explore 100+ looks curated by moment",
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
