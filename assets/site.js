// What the site's pages do (25 Dec 2026). Without it they still read, and their links still lead: only the look's buttons, sharing and the live step need it.
(() => {
  const root = document.documentElement, $ = id => document.getElementById(id);
  const kept = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  const LOOK = "asasly.theme", LANG = "asasly.lang", quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The bar: the name and the way to us stand in it once the first screen, which has them large, is left behind
  const bar = $("bar"), first = $("top");
  if (first) new IntersectionObserver(([e]) => bar.classList.toggle("top", e.isIntersecting), { rootMargin: "-260px 0px 0px 0px" }).observe(first);

  // The look: the device's own, or the one chosen here; the same key serves the privacy and terms pages
  const looks = [...document.querySelectorAll("[data-look]")], dark = matchMedia("(prefers-color-scheme: dark)");
  let step = null;
  const night = () => root.dataset.theme ? root.dataset.theme === "dark" : dark.matches;
  const tell = () => { if (step && step.contentWindow) step.contentWindow.postMessage({ night: night() }, location.origin); };
  function wear(look) {
    if (look === "light" || look === "dark") root.dataset.theme = look; else { look = "system"; delete root.dataset.theme; }
    looks.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.look === look))); tell();
  }
  looks.forEach(b => b.addEventListener("click", () => { wear(b.dataset.look); kept.set(LOOK, b.dataset.look === "system" ? null : b.dataset.look); }));
  dark.addEventListener("change", tell);
  addEventListener("storage", e => { if (e.key === LOOK) wear(e.newValue); });
  wear(kept.get(LOOK));

  // The list of languages. What is chosen is remembered
  const list = $("lang");
  list.addEventListener("click", e => {
    const a = e.target.closest("a"); if (!a) return;
    kept.set(LANG, a.lang);
    if (a.pathname === location.pathname) { e.preventDefault(); list.open = false; }   // the language of this very page
  });
  addEventListener("click", e => { if (list.open && !list.contains(e.target)) list.open = false; });
  addEventListener("keydown", e => { if (e.key === "Escape" && list.open) { list.open = false; list.querySelector("summary").focus(); } });

  // Sharing: the phone's own sheet, or the address copied, with a quiet word beside the button. A page in Arabic alone gives the address without a language:
  // it opens for each friend in their own, and whoever is to learn Arabic does not read it yet
  const share = $("share");
  if (share) {
    const link = document.querySelector('link[rel="canonical"]').href.replace("/ar/", "/") + "?v=" + document.querySelector('meta[property="og:image"]').content.split("?v=")[1];
    let tip, wait;
    const done = () => {
      share.classList.add("ok");
      if (!tip) { tip = document.createElement("div"); tip.className = "tip"; tip.setAttribute("role", "status"); document.body.append(tip); }
      tip.innerHTML = share.lastElementChild.outerHTML; tip.append(share.dataset.copied); tip.dir = root.dir;
      const b = share.getBoundingClientRect(), w = tip.offsetWidth;
      tip.style.top = b.bottom + 8 + "px"; tip.style.left = Math.max(8, Math.min(b.left + b.width / 2 - w / 2, innerWidth - w - 8)) + "px";
      requestAnimationFrame(() => tip.classList.add("on")); clearTimeout(wait);
      wait = setTimeout(() => { share.classList.remove("ok"); tip.classList.remove("on"); }, 1800);
    };
    share.addEventListener("click", async () => {
      if (matchMedia("(pointer:coarse)").matches && navigator.share) { try { await navigator.share({ title: document.title, url: link }); } catch (e) {} return; }
      try { await navigator.clipboard.writeText(link); done(); } catch (e) {}
    });
  }

  // «Help»: an address that ends in a question's name (/help/#language) opens on its answer
  const answer = () => { const q = $(location.hash.slice(1)); if (q && q.matches(".asked>details")) { q.open = true; q.scrollIntoView(); } };
  if (location.hash) answer();
  addEventListener("hashchange", answer);

  // On a computer the home page is a row of slides (slides.css). One turn of a mouse's wheel, over the live step too, takes it one slide on, and a gentle push
  // of a touchpad goes on to the slide it set out for: the browser by itself brings both back to where they began. The keys and a finger are the browser's own
  let last = -1e3, moved = -1e3, goal = 0, was = 0, far = 0, rest = 0, mouse = false, rise = null;
  const parts = document.querySelectorAll("main>section"), many = y => y / (innerHeight - bar.offsetHeight);
  const here = () => performance.now() - moved < 500 ? goal : Math.round(many(scrollY));
  const large = () => !!window.visualViewport && visualViewport.scale > 1.01;   // made larger with two fingers, a slide is read where it is left: neither the wheel nor the snapping moves it
  const risen = () => !!rise && /running|paused/.test(rise.playState);   // the look at the next slide, below
  const snap = () => root.style.scrollSnapType = large() ? "none" : "";
  const go = n => {
    if (risen()) {   // it is under way: it becomes a part of the road, so that nothing jumps and the page ends where it should
      const by = -new DOMMatrix(getComputedStyle(parts[0].parentElement).transform).f; rise.cancel();
      root.style.scrollSnapType = "none"; scrollTo({ top: scrollY + by, behavior: "instant" }); clearTimeout(rest); rest = setTimeout(snap, 900);
    }
    moved = performance.now(); goal = Math.max(0, Math.min(parts.length - 1, n)); scrollTo(0, goal * parts[0].getBoundingClientRect().height);
  };
  const turn = e => {
    const lines = e.deltaMode > 0;   // asked before the size, or Firefox counts its turns in dots
    if (e.ctrlKey || e.shiftKey || !e.deltaY || large() || e.target.closest(".lang") || !getComputedStyle(root).getPropertyValue("--one")) return;
    const now = performance.now(), begins = now - last > 150; last = now;
    if (begins) { was = here(); far = 0; mouse = lines || Math.abs(e.deltaY) >= 50 || Math.abs(e.wheelDeltaY) >= 120; }
    if (mouse) { e.preventDefault(); if (now - moved > (begins ? 350 : 900)) go(here() + Math.sign(e.deltaY)); return; }   // a quick run of turns is one; a long one goes on
    far += e.deltaY; root.style.scrollSnapType = "none"; clearTimeout(rest);   // the page follows the touchpad, and comes to rest when it is left
    rest = setTimeout(() => {
      const n = Math.round(was + many(far)); go(n === was && Math.abs(far) > 40 ? n + Math.sign(far) : n);
      rest = setTimeout(snap, 900);
    }, 100);
  };
  const slides = root.classList.contains("slides"); if (slides) { addEventListener("wheel", turn, { passive: false }); root.classList.add("on"); }   // on: the page now rests on its slides
  if (slides && window.visualViewport) visualViewport.addEventListener("resize", () => { clearTimeout(rest); snap(); });

  // Whoever opens such a page learns that there is more below. Dots at its side, one for each slide, say where one is and open the others. Every slide but the last has a button
  // at its foot in the next one's name, which beats as the slide comes. And while a slide is left alone the page rises a little, shows the head of the next one and goes back:
  // after three seconds, once more after nine; not once something in it was pressed, the live step too, nor on a slide whose next one was seen before
  let watch = () => {};
  if (slides && parts.length > 1) {
    const dots = document.createElement("nav"); dots.className = "dots"; dots.setAttribute("aria-label", document.querySelector("h1").textContent);
    dots.append(...[...parts].map(p => {
      const a = document.createElement("a"), name = document.createElement("span"), title = p.querySelector("h1,h2");
      a.href = "#" + p.id; name.className = title.className; name.innerHTML = title.innerHTML; a.append(name); return a;
    }));
    parts[0].parentElement.after(dots);
    let n = -1, seen = -1, times = 2, soon;   // the slide one is at, the furthest one reached, and how many times the next one was shown on it
    const at = () => {   // the dot of the slide one is at is marked, and its button beats as it comes
      const to = here(); if (to !== n) {
        n = to; times = quiet || n <= seen || n > parts.length - 2 ? 2 : 0; seen = Math.max(seen, n);
        [...dots.children].forEach((a, i) => { i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); parts[i].classList.toggle("here", i === n); });
      }
      still();
    };
    addEventListener("click", e => {
      const a = e.target.closest(".down,.dots a"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); go([...parts].findIndex(p => a.hash === "#" + p.id)); at();
    });
    const still = () => { clearTimeout(soon); if (times < 2) soon = setTimeout(show, times ? 9000 : 3000); };
    const show = () => {
      if (document.hidden || large() || !getComputedStyle(root).getPropertyValue("--one")) return;
      if (document.querySelector(".turning")) return still();
      times++; root.style.scrollSnapType = "none";   // or the page would follow the slide it rests on, and nothing would be seen to move
      const up = { transform: "translateY(" + -.17 * parts[0].offsetHeight + "px)" }, easing = "cubic-bezier(.45,0,.2,1)";
      rise = parts[0].parentElement.animate([{ transform: "none", easing }, { ...up, offset: .36 }, { ...up, offset: .62, easing }, { transform: "none" }], 2400);
      rise.onfinish = () => {
        if (performance.now() - last > 200) snap();   // where a finger moved the page meanwhile it rests on a slide again; a push of a touchpad under way sees to it itself
        parts[n].classList.remove("here"); void parts[n].offsetWidth; parts[n].classList.add("here"); still();   // and the button beats once more
      };
    };
    const touched = e => {
      if (e.type === "pointerdown" || e.type === "keydown") times = 2;
      still(); if (!risen() || e.button > 0) return;   // a press of the right button may have no end that the page is told of
      if (e.type === "keydown") { rise.cancel(); snap(); }
      else if (e.type === "pointerdown") { rise.pause(); ["pointerup", "pointercancel"].forEach(t => e.view.addEventListener(t, () => setTimeout(() => risen() && rise.play()), { once: true })); }   // what is pressed stays under the hand
      else rise.updatePlaybackRate(rise.currentTime < 1200 ? -3 : 3);
    };
    watch = w => { ["wheel", "pointerdown", "keydown", "scroll"].forEach(t => w.addEventListener(t, touched, { passive: true, capture: true })); w.addEventListener("pointermove", still, { passive: true }); };
    watch(window); addEventListener("scroll", at, { passive: true }); addEventListener("load", still); at();
  }

  // The app's own step: asked for when the visitor comes near it, never before; and where there are several, another when its kind is chosen
  const live = $("live"), kinds = $("kinds"), all = kinds ? [...kinds.children] : [];
  if (live) {
    const near = new IntersectionObserver(seen => { if (seen.some(e => e.isIntersecting)) open(live.dataset.try); }, { rootMargin: "600px" });
    const open = at => {
      near.disconnect(); const f = step = document.createElement("iframe"); f.title = live.dataset.title; f.src = "/try/" + at + "/" + (night() ? "#night" : ""); live.replaceChildren(f);
      if (slides) f.addEventListener("load", () => { f.contentWindow.addEventListener("wheel", turn, { passive: false }); watch(f.contentWindow); });
    };
    near.observe(live);
    if (kinds) kinds.hidden = false;
    addEventListener("message", e => {   // a step is done: the kind after it calls
      const n = all.findIndex(k => k.getAttribute("aria-pressed") === "true") + 1;
      if (n && all[n] && step && e.source === step.contentWindow && e.data && e.data.liveStep === "done") all[n].classList.add("next");
    });
    all.forEach(k => k.addEventListener("click", () => { all.forEach(x => { x.setAttribute("aria-pressed", x === k); x.classList.remove("next"); }); open(k.value); }));
  }

  // The turning mark: once the page has arrived it turns one time (60 frames of 40 ms) and gives way to the still one. Left out where the visitor saves
  // data, on a slow line, and where motion is unwelcome. AVIF (314 kB) for the browsers made on Chromium, WebP (831 kB) for the others: Safari and Firefox
  // say they open AVIF, but a moving one on a clear ground has come out black or a few frames a second in them (WebKit 275906 and 305155, Mozilla 1909646).
  const mark = $("mark"), line = navigator.connection;
  if (mark && !quiet && !(line && (line.saveData || /2g|3g/.test(line.effectiveType)))) addEventListener("load", () => {
    const t = new Image(), chromium = navigator.userAgentData && navigator.userAgentData.brands.some(b => b.brand === "Chromium");
    t.className = "turn"; t.alt = "";
    t.onload = () => {
      mark.append(t); requestAnimationFrame(() => mark.classList.add("turning"));
      setTimeout(() => mark.classList.add("settle"), 2450); setTimeout(() => { mark.classList.remove("turning", "settle"); t.remove(); }, 2800);
    };
    t.onerror = () => { t.onerror = null; t.src = "/hamza43-turn.webp"; };
    t.src = chromium ? "/hamza43-turn.avif" : "/hamza43-turn.webp";
  });
})();
