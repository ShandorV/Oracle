document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById('newsletterForm');
    if (!form) return;

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        const emailInput = document.getElementById('subscriberEmail');
        const signInput = document.getElementById('subscriberSign');
        const termsCheck = document.getElementById('termsCheck');
        const btn = document.getElementById('subBtn');
        const msg = document.getElementById('subResponse');
        
        const email = emailInput.value.trim();
        const sign = signInput ? signInput.value.trim() : '';

        if (!termsCheck.checked) {
            msg.style.display = "block";
            msg.style.color = "#ef4444";
            msg.textContent = "You must accept our Terms & Privacy policy to align with our circle.";
            return;
        }

        if (!email) return;

        btn.innerText = "Subscribing...";
        btn.disabled = true;
        msg.style.display = "none";

        try {
            const WORKER_URL = 'https://astro-newsletter.astroinsight.workers.dev/subscribe';

            const payload = sign ? { email: email, sign: sign } : { email: email };
            const response = await fetch(WORKER_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            const data = await response.json();
            msg.style.display = "block";
            
            if (response.ok) {
                msg.style.color = "var(--glow-color)";
                msg.textContent = data.success || "Your path is aligned. You are now tuned to the cosmic frequencies.";
                form.reset();
                if (signInput) signInput.value = '';
                const ddSelected = document.querySelector('#custom-dropdown-newsletter .selected-content');
                if (ddSelected) ddSelected.innerHTML = 'Your Sign (optional)';
            } else {
                msg.style.color = "#ef4444";
                msg.textContent = data.error || "The cosmic link was interrupted. Please try again.";
            }
        } catch (err) {
            msg.style.display = "block";
            msg.style.color = "#ef4444";
            msg.textContent = "Connection disrupted. Please try again.";
        } finally {
            btn.innerText = "Subscribe";
            btn.disabled = false;
        }
    });
});