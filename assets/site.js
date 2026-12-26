// What the site's pages do (25 Dec 2026). Without it they still read, and their links still lead: only the look's buttons, sharing and the live step need it.
(() => {
  const root = document.documentElement, $ = id => document.getElementById(id);
  const kept = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  const LOOK = "asasly.theme", LANG = "asasly.lang", quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // An Arab reader, at an address without a language: the page is the same with its two languages the other way round, and its tab, its buttons' names, the
  // language marked in the list and the ready email are Arabic
  const list = $("lang"), arab = root.classList.contains("arab");
  if (arab) {
    const [ar, en] = ["ar", "en"].map(l => list.querySelector(`li [hreflang=${l}]`)); ar.setAttribute("aria-current", "page"); en.removeAttribute("aria-current");
    document.title = root.dataset.tab; $("share").dataset.copied = $("share").dataset.copiedAr; if ($("live")) $("live").dataset.title = $("live").dataset.titleAr;
    document.querySelectorAll("[data-ar]").forEach(e => { e.setAttribute("aria-label", e.dataset.ar); if (e.title) e.title = e.dataset.ar; });
    document.querySelectorAll('a[href*="%5Ben%5D"]').forEach(a => { a.href = a.href.replace("%5Ben%5D", "%5Bar%5D"); });
  }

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

  // The list of languages. What is chosen is remembered. Arabic stands on every page, so it is a choice only where it is the device's language or the page's
  if (arab || (navigator.languages && navigator.languages[0] || navigator.language || "").split("-")[0] === "ar") list.querySelector("li[hidden]").hidden = false;
  list.addEventListener("click", e => {
    const a = e.target.closest("a"); if (!a) return;
    kept.set(LANG, a.lang);
    if (a.pathname === location.pathname) { e.preventDefault(); history.replaceState(null, "", a.href); location.reload(); }   // the same address, in the other order
  });
  addEventListener("click", e => { if (list.open && !list.contains(e.target)) list.open = false; });
  addEventListener("keydown", e => { if (e.key === "Escape" && list.open) { list.open = false; list.querySelector("summary").focus(); } });

  // Sharing: the phone's own sheet, or the address copied, with a quiet word beside the button
  const share = $("share");
  if (share) {
    const link = document.querySelector('link[rel="canonical"]').href + "?v=" + document.querySelector('meta[property="og:image"]').content.split("?v=")[1];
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

  // The app's own step: asked for when the visitor comes near it, never before
  const live = $("live");
  if (live) {
    const near = new IntersectionObserver(seen => {
      if (!seen.some(e => e.isIntersecting)) return;
      near.disconnect(); step = document.createElement("iframe"); step.title = live.dataset.title; step.src = "/try/ba/" + (night() ? "#night" : ""); live.replaceChildren(step);
    }, { rootMargin: "600px" });
    near.observe(live);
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
