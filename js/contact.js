/* VYBE Contact Form Handler — Web3Forms/Formsubmit + Instant Gmail/Mailto Fallback */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#contact-form");
    if (!form) return;

    const statusEl = document.querySelector("#contact-status");
    const submitBtn = document.querySelector("#contact-submit");
    const honeyEl = form.querySelector('input[name="_honey"]');

    /* Web3Forms access key for silent background delivery to Shubhamsharma.x13@gmail.com */
    const WEB3FORMS_KEY = "f9a0605e-ece3-4ed1-bd63-421f9cc566a8";

    function showStatus(html, type) {
        statusEl.innerHTML = html;
        statusEl.className = `form-status is-visible ${type === "error" ? "is-error" : "is-success"}`;
    }

    function buildMailLinks(name, email, occasion, message) {
        const subject = encodeURIComponent(`VYBE Inquiry from ${name} (${occasion})`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nOccasion: ${occasion}\n\nMessage:\n${message}`);
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=Shubhamsharma.x13@gmail.com&su=${subject}&body=${body}`;
        const mailtoUrl = `mailto:Shubhamsharma.x13@gmail.com?subject=${subject}&body=${body}`;
        return { gmailUrl, mailtoUrl };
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

        let delivered = false;

        if (WEB3FORMS_KEY) {
            try {
                const res = await fetch("https://api.web3forms.com/submit", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Accept": "application/json" },
                    body: JSON.stringify({
                        access_key: WEB3FORMS_KEY,
                        name,
                        email,
                        occasion,
                        message,
                        subject: `VYBE inquiry from ${name} (${occasion})`
                    })
                });
                const data = await res.json();
                if (res.ok && data.success) delivered = true;
            } catch {
                /* fall through to mail fallback */
            }
        } else {
            try {
                const res = await fetch("https://formsubmit.co/ajax/Shubhamsharma.x13@gmail.com", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Accept": "application/json" },
                    body: JSON.stringify({
                        name,
                        email,
                        occasion,
                        message,
                        _subject: `VYBE inquiry from ${name} (${occasion})`
                    })
                });
                if (res.ok) delivered = true;
            } catch {
                /* Formsubmit unavailable or blocked — show instant pre-filled Gmail/Mailto dispatch */
            }
        }

        if (delivered) {
            showStatus("inquiry sent! shubham will reply on your email soon.", "success");
            form.reset();
        } else {
            const { gmailUrl, mailtoUrl } = buildMailLinks(name, email, occasion, message);
            showStatus(
                `inquiry ready for <strong>Shubhamsharma.x13@gmail.com</strong> — send with one click:<br>` +
                `<span style="display:inline-flex;gap:10px;flex-wrap:wrap;margin-top:8px;">` +
                `<a class="btn-primary" style="min-height:36px;padding:6px 14px;font-size:13px;" href="${gmailUrl}" target="_blank" rel="noopener noreferrer">send via gmail ↗</a>` +
                `<a class="btn-ghost" style="min-height:36px;padding:6px 14px;font-size:13px;" href="${mailtoUrl}">open mail app ↗</a>` +
                `</span>`,
                "success"
            );
        }

        submitBtn.disabled = false;
        submitBtn.textContent = "send inquiry →";
    });
});
