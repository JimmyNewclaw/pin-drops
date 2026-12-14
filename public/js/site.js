// Light and dark mode toggle. The head script applies a saved choice before
// first paint; with no saved choice the page follows the device setting.
(function () {
  var root = document.documentElement;
  var btn = document.querySelector(".theme-btn");
  if (!btn) return;
  var media = window.matchMedia("(prefers-color-scheme: dark)");

  function current() {
    return root.getAttribute("data-theme") || (media.matches ? "dark" : "light");
  }
  function label() {
    btn.setAttribute("aria-pressed", current() === "dark" ? "true" : "false");
  }

  btn.addEventListener("click", function () {
    var next = current() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    label();
  });
  media.addEventListener("change", label);
  label();
})();

// Contact form: name plus a phone or an email, posted as JSON to /api/contact,
// replaced in place by the success screen.
(function () {
  var form = document.querySelector(".contact-form");
  if (!form) return;
  var errBox = form.querySelector(".form-error");
  var btn = form.querySelector(".btn-send");
  var label = btn.querySelector(".btn-label");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");

  // The send button's words slide out and the new ones slide in.
  function setLabel(text) {
    if (!label || still.matches) { (label || btn).textContent = text; return; }
    label.classList.remove("in");
    label.classList.add("out");
    setTimeout(function () {
      label.textContent = text;
      label.classList.remove("out");
      void label.offsetWidth;
      label.classList.add("in");
    }, 140);
  }

  // A missed field shakes once, so the message is noticed on a phone.
  function shake(el) {
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
  }
  function flag(field) {
    field.setAttribute("aria-invalid", "true");
    field.addEventListener("input", function clear() {
      field.removeAttribute("aria-invalid");
      field.removeEventListener("input", clear);
    });
  }

  // Keep ad tracking for the whole visit.
  try {
    var q = new URLSearchParams(location.search);
    ["utm_source", "utm_campaign"].forEach(function (k) {
      if (q.get(k)) sessionStorage.setItem(k, q.get(k));
      var v = sessionStorage.getItem(k);
      if (v) form.elements[k].value = v;
    });
  } catch (e) {}

  function showError(text, withEmail) {
    errBox.textContent = text;
    if (withEmail) {
      errBox.appendChild(document.createTextNode(" You can also email "));
      var a = document.createElement("a");
      a.href = "mailto:info@pindrops.ca";
      a.textContent = "info@pindrops.ca";
      errBox.appendChild(a);
      errBox.appendChild(document.createTextNode(" or call 905-960-4770."));
    }
    errBox.hidden = false;
    shake(errBox);
  }

  function success(first) {
    var wrap = document.createElement("div");
    wrap.className = "sent";
    wrap.innerHTML =
      '<svg class="sent-check" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="36"/><path d="M22 37l9 9 19-20"/></svg>' +
      '<h3 tabindex="-1"></h3>' +
      "<p>I'll look at how you show up on Google and get back to you.</p>" +
      '<div class="talk-btns"><a class="btn btn-line" href="tel:+19059604770">Call me</a><a class="btn btn-line" href="sms:+19059604770">Text me</a></div>';
    wrap.querySelector("h3").textContent = first ? "Thanks, " + first + ". I have your message." : "Thanks. I have your message.";
    var box = form.parentNode;
    box.replaceChild(wrap, form);
    var talk = box.querySelector(".talk");
    if (talk) talk.remove();
    wrap.scrollIntoView({ block: "center" });
    wrap.querySelector("h3").focus({ preventScroll: true });
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    errBox.hidden = true;
    var f = form.elements;
    var name = f.name.value.trim();
    if (!name) { showError("Please add your name."); flag(f.name); f.name.focus(); return; }
    if (!f.phone.value.trim() && !f.email.value.trim()) {
      showError("Please add a phone number or an email so I can reply.");
      flag(f.phone); flag(f.email);
      f.phone.focus();
      return;
    }
    var data = {
      name: name,
      business: f.business.value,
      phone: f.phone.value,
      email: f.email.value,
      town: f.town.value,
      website: f.website.value,
      message: f.message.value,
      heard: f.heard.value,
      fax: f.fax.value,
      utm_source: f.utm_source.value,
      utm_campaign: f.utm_campaign.value,
      needs: Array.prototype.map.call(form.querySelectorAll('input[name="needs"]:checked'), function (c) { return c.value; })
    };
    btn.disabled = true;
    setLabel("Sending");
    fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data)
    }).then(function (res) {
      return res.json().catch(function () { return { ok: false }; }).then(function (body) {
        if (res.ok && body.ok) {
          setLabel("Sent");
          setTimeout(function () { success(name.split(/\s+/)[0]); }, still.matches ? 0 : 650);
          return;
        }
        if (res.status === 422 && body.error) { showError(body.error); }
        else { showError("That didn't go through.", true); }
        btn.disabled = false;
        setLabel("Send");
      });
    }).catch(function () {
      showError("That didn't go through.", true);
      btn.disabled = false;
      setLabel("Send");
    });
  });
})();

// The monthly price pops in, and "AI" shimmers, the first time each is seen.
(function () {
  // The shimmer runs three passes, then stops on plain ink.
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var pop = document.querySelector(".pop-num");
  if (pop) pop.classList.add("ready");
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("go");
      seen.unobserve(e.target);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll(".pop-num, .shimmer").forEach(function (el) { seen.observe(el); });
})();
