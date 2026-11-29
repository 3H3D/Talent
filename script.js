const form = document.getElementById("talentForm");
const submitBtn = document.getElementById("submitBtn");
const statusBox = document.getElementById("formStatus");
const genreSelect = document.getElementById("genre");
const customGenreInput = document.getElementById("customGenre");
const demoUrlInput = document.getElementById("demoUrl");

function setStatus(type, message) {
    if (!statusBox) return;
    statusBox.className = type ? `form-status is-${type}` : "form-status";
    statusBox.textContent = message;
}

function syncCustomGenreField() {
    if (!genreSelect || !customGenreInput) return;
    const isOther = genreSelect.value === "other";
    customGenreInput.hidden = !isOther;
    customGenreInput.required = isOther;
    if (!isOther) {
        customGenreInput.value = "";
    }
}

function isValidHttpUrl(rawUrl) {
    try {
        const parsed = new URL(rawUrl.trim());
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
}

if (genreSelect && customGenreInput) {
    syncCustomGenreField();
    genreSelect.addEventListener("change", syncCustomGenreField);
}

if (form && submitBtn && statusBox) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        setStatus("", "");

        if (demoUrlInput && !isValidHttpUrl(demoUrlInput.value)) {
            setStatus("error", "Please enter a valid demo track URL starting with https:// or http://.");
            demoUrlInput.focus();
            return;
        }

        if (genreSelect?.value === "other" && customGenreInput && !customGenreInput.value.trim()) {
            setStatus("error", "Please specify your primary genre.");
            customGenreInput.focus();
            return;
        }

        const originalBtnText = submitBtn.textContent || "Submit Demo";
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";

        try {
            const formData = new FormData(form);

            if (genreSelect?.value === "other" && customGenreInput?.value.trim()) {
                formData.set("genre", customGenreInput.value.trim());
            }
            formData.delete("customGenre");

            const response = await fetch(form.action, {
                method: form.method || "POST",
                body: formData,
                headers: {
                    Accept: "application/json",
                },
            });

            if (response.ok) {
                setStatus("success", "Thank you! Your demo submission has been sent to Ferwap Music Entertainment.");
                form.reset();
                syncCustomGenreField();
            } else {
                const data = await response.json().catch(() => ({}));
                const message = data.errors?.[0]?.message || "Unable to submit form. Please try again.";
                setStatus("error", message);
            }
        } catch {
            setStatus("error", "Network error occurred. Please check your connection and try again.");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    });
}
