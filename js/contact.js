/* VYBE Contact Form Handler — Formsubmit.co + Validation + Mailto Fallback */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#contact-form");
    if (!form) return;

    const statusEl = document.querySelector("#contact-status");
    const submitBtn = document.querySelector("#contact-submit");
    const honeyEl = form.querySelector('input[name="_honey"]');

    function showStatus(message, type) {
        statusEl.textContent = message;
        statusEl.className = `form-status is-visible ${type === "error" ? "is-error" : "is-success"}`;
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (honeyEl && honeyEl.value.trim() !== "") return;

        const name = form.querySelector("#c-name").value.trim();
        const email = form.querySelector("#c-email").value.trim();
        const occasion = form.querySelector("#c-occasion").value;
        const message = form.querySelector("#c-message").value.trim();

        if (!name || !email.includes("@") || message.length < 6) {
            showStatus("please enter your name, a valid email, and a short message.", "error");
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = "sending...";

        try {
            const res = await fetch("https://formsubmit.co/ajax/Shubhamsharma.x13@gmail.com", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    occasion,
                    message,
                    _subject: `VYBE inquiry from ${name} (${occasion})`
                })
            });

            if (res.ok) {
                showStatus("inquiry sent! shubham will reply on your email soon.", "success");
                form.reset();
            } else {
                showStatus("couldn't reach the form relay right now — click the direct email button on the right.", "error");
            }
        } catch {
            showStatus("network blocked the form relay — use the direct email link on the right.", "error");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "send inquiry →";
        }
    });
});
