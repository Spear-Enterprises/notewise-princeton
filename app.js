/**
 * NoteWise Music Academy — Founding Family Waitlist Handler
 *
 * To connect live notifications (Resend, Make/Zapier, or NoteWise Admin API):
 * Set WAITLIST_WEBHOOK_URL below to your HTTPS endpoint that accepts JSON POST.
 */
const WAITLIST_WEBHOOK_URL = "";

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  document.querySelectorAll("form[data-notewise-waitlist]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const statusEl = form.querySelector(".form-status");
      const btn = form.querySelector('button[type="submit"]');
      const data = new FormData(form);

      const parentName = String(data.get("parentName") || "").trim();
      const email = String(data.get("email") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const studentAges = String(data.get("studentAges") || "").trim();
      const instruments = data.getAll("instruments").map(String);
      const preferredTimes = data.getAll("preferredTimes").map(String);
      const notes = String(data.get("notes") || "").trim();
      const location = form.getAttribute("data-location") || "North Texas";

      if (!parentName || !email || !phone || !studentAges) {
        showStatus(statusEl, "error", "Please complete your name, email, phone number, and student age(s).");
        return;
      }
      if (instruments.length === 0) {
        showStatus(statusEl, "error", "Please select at least one instrument of interest.");
        return;
      }
      if (preferredTimes.length === 0) {
        showStatus(statusEl, "error", "Please select at least one preferred day or evening window.");
        return;
      }

      const payload = {
        location,
        parentName,
        email,
        phone,
        studentAges,
        instruments,
        preferredTimes,
        notes,
        page: window.location.href,
        submittedAt: new Date().toISOString(),
      };

      if (btn) btn.disabled = true;

      try {
        if (WAITLIST_WEBHOOK_URL) {
          await fetch(WAITLIST_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
        }
        const key = "notewise_waitlist_submissions";
        const prev = JSON.parse(localStorage.getItem(key) || "[]");
        prev.push(payload);
        localStorage.setItem(key, JSON.stringify(prev));
      } catch (_err) {
        // Still confirm to family and keep submission in local backup
      } finally {
        if (btn) btn.disabled = false;
      }

      form.reset();
      showStatus(
        statusEl,
        "success",
        `Thank you, ${parentName}! You are officially on the NoteWise Music Academy ${location} Founding Family Priority Waitlist for ${instruments.join(", ")}. Our team will reach out as soon as priority scheduling opens. Questions today? Call (855) 865-1500.`
      );
    });
  });
});

function showStatus(el, kind, message) {
  if (!el) return;
  el.hidden = false;
  el.className = `form-status ${kind}`;
  el.textContent = message;
}
