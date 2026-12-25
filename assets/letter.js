// A letter's page (26 Dec 2026): a key says its sound when it is pressed, one at a time, and from its beginning when it is pressed again.
(() => {
  const line = navigator.connection; let now = null;
  const hush = () => { if (!now) return; now.key.classList.remove("on"); now.sound.pause(); now = null; };
  document.querySelectorAll("[data-say]").forEach(key => {
    const sound = new Audio(); sound.preload = "none"; sound.src = key.dataset.say;
    key.addEventListener("click", () => {
      hush(); const press = now = { key, sound }; sound.currentTime = 0; key.classList.add("on");
      sound.play().catch(() => { if (now === press) hush(); });   // asked of the press, not of the sound: a second quick press ends the first one's play, and must itself be heard
    });
    sound.addEventListener("ended", () => { if (now && now.sound === sound) hush(); });
    // The four sounds, some 60 kB, are brought once the page itself has come, so that the first press is heard at once; not where the visitor saves data
    if (!(line && line.saveData)) addEventListener("load", () => { sound.preload = "auto"; });
  });
})();
