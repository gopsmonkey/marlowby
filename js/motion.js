/* Marlowby — interface transitions
   Small motion details layered on top of main.js. Each one is modelled on a
   pattern from the transitions.dev library (named beside it) and written for
   this site. Nothing here is needed for a page to work: if this file fails,
   every control still does its job, just without the movement. Everything is
   skipped for people who ask their device for reduced motion. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const EASE = "cubic-bezier(.22, 1, .36, 1)";              // the library's "smooth out"
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const watch = (el, opts, fn) => { if (el) new MutationObserver(fn).observe(el, opts); };

  /* ---------- Tabs sliding: a pill follows the pressed button ---------- */
  $$(".billing-toggle, .faq-filters").forEach((group) => {
    const btns = $$("button[aria-pressed]", group);
    if (btns.length < 2) return;
    group.classList.add("has-pill");
    const pill = document.createElement("span");
    pill.className = "slide-pill"; pill.setAttribute("aria-hidden", "true");
    group.prepend(pill);
    let first = true;
    const place = () => {
      const on = btns.find((b) => b.getAttribute("aria-pressed") === "true") || btns[0];
      pill.style.transition = first ? "none" : "";
      pill.style.width = on.offsetWidth + "px"; pill.style.height = on.offsetHeight + "px";
      pill.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
      first = false;
    };
    btns.forEach((b) => watch(b, { attributes: true, attributeFilter: ["aria-pressed"] }, place));
    addEventListener("resize", place);
    requestAnimationFrame(place);
  });

  /* ---------- Number pop-in: prices swap digit by digit ---------- */
  $$(".plan .amount").forEach((el) => {
    let busy = false, last = el.textContent;
    watch(el, { childList: true, characterData: true, subtree: true }, () => {
      if (busy) return;
      const now = el.textContent;
      if (now === last) return;
      busy = true;
      el.setAttribute("aria-label", now);
      el.innerHTML = [...now].map((c, i) => `<span class="pop-digit" aria-hidden="true" style="--i:${i}">${c}</span>`).join("");
      last = now;
      busy = false;
    });
  });

  /* ---------- Number subtle change: only the changed characters cross-fade ---------- */
  const cd = document.getElementById("countdown");
  if (cd) {
    let busy = false, last = cd.textContent;
    watch(cd, { childList: true, characterData: true, subtree: true }, () => {
      if (busy) return;
      const now = cd.textContent;
      if (now === last) return;
      busy = true;
      cd.innerHTML = [...now].map((c, i) => (c !== last[i] ? `<span class="subtle-digit">${c}</span>` : c)).join("");
      last = now;
      busy = false;
    });
  }

  /* ---------- Spinning counter: vote percentages roll on a drum ---------- */
  $$(".vote-item .pct").forEach((el) => {
    let busy = false;
    const drum = (text) => [...text].map((c) => /\d/.test(c)
      ? `<span class="drum" aria-hidden="true"><span class="drum-reel" style="--d:${c}">${"0123456789".split("").map((n) => `<span>${n}</span>`).join("")}</span></span>`
      : `<span aria-hidden="true">${c}</span>`).join("");
    const update = () => {
      // main.js writes plain text; anything with child elements is our own reels
      if (busy || el.firstElementChild) return;
      const now = el.textContent;
      if (el.dataset.val === now) return;
      busy = true;
      const prev = el.dataset.val;
      el.dataset.val = now;
      el.setAttribute("aria-label", now);
      if (prev && prev.length === now.length) {   // same width: just roll the reels
        el.innerHTML = drum(prev);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          $$(".drum-reel", el).forEach((r, i) => r.style.setProperty("--d", now.replace(/\D/g, "")[i]));
          busy = false;
        }));
        el.dataset.val = now;
      } else { el.innerHTML = drum(now); busy = false; }
    };
    watch(el, { childList: true, characterData: true, subtree: true }, update);
    update();
  });

  /* ---------- Like button: a vote pops and throws a few sparks ---------- */
  $$(".vote-item button").forEach((btn) => {
    watch(btn, { attributes: true, attributeFilter: ["aria-pressed"] }, () => {
      if (btn.getAttribute("aria-pressed") !== "true" || btn.dataset.burst === "1") { btn.dataset.burst = btn.getAttribute("aria-pressed") === "true" ? "1" : ""; return; }
      btn.dataset.burst = "1";
      btn.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }],
        { duration: 350, easing: "cubic-bezier(.34, 1.96, .64, 1)" });
      const r = btn.getBoundingClientRect();
      for (let i = 0; i < 8; i++) {
        const p = document.createElement("i");
        p.className = "spark";
        const a = (i / 8) * Math.PI * 2, d = 22 + (i % 2) * 8;
        p.style.left = r.left + r.width / 2 + "px"; p.style.top = r.top + r.height / 2 + "px";
        document.body.appendChild(p);
        p.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(.3)`, opacity: 0 }],
        { duration: 600, easing: EASE }).onfinish = () => p.remove();
      }
    });
  });

  /* ---------- Toast: a short confirmation rises in after a vote ---------- */
  const status = document.getElementById("vote-status");
  if (status) {
    const toast = document.createElement("div");
    toast.className = "toast"; toast.setAttribute("aria-hidden", "true");   // the live region already speaks it
    document.body.appendChild(toast);
    let t;
    watch(status, { childList: true, characterData: true, subtree: true }, () => {
      if (!status.textContent.trim()) return;
      toast.textContent = status.textContent;
      toast.classList.remove("is-on"); void toast.offsetWidth; toast.classList.add("is-on");
      clearTimeout(t); t = setTimeout(() => toast.classList.remove("is-on"), 2600);
    });
  }

  /* ---------- Accordion: FAQ answers open by height, chevron turns ---------- */
  $$(".faq details").forEach((d) => {
    const sum = d.querySelector("summary");
    const body = d.querySelector(".answer");
    if (!sum || !body) return;
    let anim = null;
    sum.addEventListener("click", (e) => {
      e.preventDefault();
      if (anim) anim.cancel();
      const start = d.offsetHeight;
      const opening = !d.open;
      if (opening) d.open = true;
      const end = opening ? sum.offsetHeight + body.offsetHeight : sum.offsetHeight;
      d.style.overflow = "hidden";
      d.classList.toggle("is-closing", !opening);
      anim = d.animate({ height: [start + "px", end + "px"] }, { duration: 250, easing: EASE });
      body.animate(opening ? { opacity: [0, 1], filter: ["blur(2px)", "blur(0)"], transform: ["translateY(-4px)", "none"] }
        : { opacity: [1, 0], filter: ["blur(0)", "blur(2px)"] }, { duration: 250, easing: EASE });
      anim.onfinish = () => { if (!opening) d.open = false; d.style.overflow = ""; d.classList.remove("is-closing"); anim = null; };
    });
  });

  /* ---------- Error state shake: a field that fails validation shakes once ---------- */
  $$(".field").forEach((f) => {
    let was = f.classList.contains("invalid");
    watch(f, { attributes: true, attributeFilter: ["class"] }, () => {
      const is = f.classList.contains("invalid");
      if (is && !was) {
        f.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" },
          { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }],
        { duration: 340, easing: "cubic-bezier(.36,.07,.19,.97)" });
      }
      was = is;
    });
  });

  /* ---------- Text states swap: messages that change blur across ---------- */
  $$(".form-msg, .quiz-out, .map-detail h3, .map-detail > p, #faq-count, #search-count").forEach((el) => {
    let last = el.textContent;
    watch(el, { childList: true, characterData: true, subtree: true }, () => {
      if (el.textContent === last) return;
      last = el.textContent;
      el.animate({ opacity: [0, 1], filter: ["blur(2px)", "blur(0)"], transform: ["translateY(4px)", "none"] }, { duration: 300, easing: EASE });
    });
  });

  /* ---------- Card resize + panel reveal: the map card and quiz result change size smoothly ---------- */
  const smoothResize = (el, trigger, opts) => {
    if (!el) return;
    let h = el.offsetHeight, anim = null;
    const go = () => {
      const from = h; el.style.height = ""; const to = el.offsetHeight; h = to;
      if (Math.abs(from - to) < 2) return;
      if (anim) anim.cancel();
      el.style.overflow = "hidden";
      anim = el.animate({ height: [from + "px", to + "px"] }, { duration: opts.dur, easing: EASE });
      anim.onfinish = () => { el.style.overflow = ""; anim = null; };
    };
    trigger(go);
    addEventListener("resize", () => { h = el.offsetHeight; });
  };
  const md = document.getElementById("map-detail");
  smoothResize(md, (go) => watch(md, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["hidden"] }, go), { dur: 300 });
  const qr = document.getElementById("quiz-result");
  smoothResize(qr, (go) => watch(qr, { childList: true, subtree: true }, () => {
    go();
    qr.animate({ opacity: [0, 1], filter: ["blur(2px)", "blur(0)"], transform: ["translateY(10px)", "none"] }, { duration: 400, easing: EASE });
  }), { dur: 350 });

  /* ---------- Page side by side: the sign-up steps slide the way you are going ---------- */
  const steps = $$("#join-form .form-step");
  if (steps.length) {
    let cur = steps.findIndex((s) => s.classList.contains("active"));
    steps.forEach((s, i) => watch(s, { attributes: true, attributeFilter: ["class"] }, () => {
      if (!s.classList.contains("active") || i === cur) return;
      const dir = i > cur ? 1 : -1;
      cur = i;
      s.animate({ opacity: [0, 1], transform: [`translateX(${dir * 8}px)`, "none"], filter: ["blur(3px)", "blur(0)"] }, { duration: 250, easing: EASE });
    }));
  }

  /* ---------- Success check: the "you're in" mark draws itself ---------- */
  const ok = document.getElementById("join-success");
  if (ok) watch(ok, { attributes: true, attributeFilter: ["hidden"] }, () => {
    if (ok.hidden || ok.querySelector(".ok-check")) return;
    const wrap = document.createElement("div");
    wrap.className = "ok-check"; wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>';
    ok.prepend(wrap);
  });

  /* ---------- Checkbox check: ticks draw on with a stroke ---------- */
  $$('#join-form input[type="checkbox"]').forEach((c) => c.classList.add("tick"));

  /* ---------- Input clear with dissolve: search boxes clear word by word ---------- */
  $$("#faq-search, #q").forEach((input) => {
    const box = document.createElement("span");
    box.className = "clear-wrap";
    input.parentNode.insertBefore(box, input); box.appendChild(input);
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "clear-btn"; btn.setAttribute("aria-label", "Clear the search");
    btn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
    box.appendChild(btn);
    const ghost = document.createElement("span"); ghost.className = "clear-ghost"; ghost.setAttribute("aria-hidden", "true");
    box.appendChild(ghost);
    const sync = () => box.classList.toggle("has-text", !!input.value);
    input.addEventListener("input", sync); sync();
    btn.addEventListener("click", () => {
      const cs = getComputedStyle(input);
      ghost.style.font = cs.font; ghost.style.paddingLeft = cs.paddingLeft; ghost.style.paddingTop = cs.paddingTop;
      ghost.innerHTML = input.value.split(/(\s+)/).map((w, i) => /\s/.test(w) ? w : `<span style="--i:${i}">${w.replace(/[&<>]/g, "")}</span>`).join("");
      box.classList.add("is-clearing");
      setTimeout(() => {
        input.value = ""; input.dispatchEvent(new Event("input", { bubbles: true }));
        box.classList.remove("is-clearing"); ghost.textContent = ""; input.focus();
      }, 320);
    });
  });

  /* ---------- Skeleton loader and reveal: box photos pulse until they arrive ---------- */
  $$(".product-img img, .md-img img, .route-card img, .c-now-img img").forEach((img) => {
    if (img.hidden) return;
    if (img.complete && img.naturalWidth) return;
    const host = img.parentElement; host.classList.add("skeleton");
    img.addEventListener("load", () => { host.classList.remove("skeleton"); img.classList.add("revealed"); }, { once: true });
  });
  const sr = document.getElementById("search-results");
  if (sr) watch(sr, { childList: true }, () => $$("li", sr).forEach((li, i) => li.style.setProperty("--i", i)));

  /* ---------- Tooltip: map pins name their city; it travels between pins ---------- */
  const usmap = document.querySelector(".us-map");
  if (usmap) {
    const host = usmap.parentElement; host.style.position = host.style.position || "relative";
    const tip = document.createElement("div"); tip.className = "pin-tip"; tip.setAttribute("aria-hidden", "true");
    host.appendChild(tip);
    let warm = false, delay;
    const show = (pin) => {
      const r = pin.getBoundingClientRect(), hr = host.getBoundingClientRect();
      tip.textContent = (pin.dataset.city || "").split(",")[0];
      tip.style.setProperty("--x", r.left - hr.left + r.width / 2 + "px");
      tip.style.setProperty("--y", r.top - hr.top + "px");
      clearTimeout(delay);
      if (warm) tip.classList.add("is-on", "is-moving");
      else delay = setTimeout(() => { tip.classList.add("is-on"); warm = true; }, 300);
    };
    const hide = () => { clearTimeout(delay); tip.classList.remove("is-on", "is-moving"); setTimeout(() => { if (!tip.classList.contains("is-on")) warm = false; }, 400); };
    $$(".pin", usmap).forEach((p) => {
      p.addEventListener("pointerenter", () => show(p)); p.addEventListener("pointerleave", hide);
      p.addEventListener("focus", () => show(p)); p.addEventListener("blur", hide);
    });
  }

  /* ---------- 3D tilt: box cards lean toward the pointer, with a glare ---------- */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".product, .route-card, .maker-tile, .vote-tile, .plan").forEach((card) => {
      card.classList.add("tilt");
      const glare = document.createElement("span"); glare.className = "tilt-glare"; glare.setAttribute("aria-hidden", "true");
      card.appendChild(glare);
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--rx", ((0.5 - y) * 7).toFixed(2) + "deg");
        card.style.setProperty("--ry", ((x - 0.5) * 9).toFixed(2) + "deg");
        card.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); card.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
        card.classList.add("is-tilting");
      });
      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg");
      });
    });
  }
})();
