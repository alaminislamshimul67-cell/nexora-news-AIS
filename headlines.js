// Bengali headline strip: slow, seamless marquee.
(function () {
  if (typeof updateTicker !== "function" || typeof translateToBangla !== "function") return;

  const originalUpdateTicker = updateTicker;
  let renderToken = 0;

  function setMarqueeSpeed(track, pixelsPerSecond) {
    if (!track) return;
    // The content is duplicated, so moving half its width completes one loop.
    const distance = Math.max(1, track.scrollWidth / 2);
    const seconds = Math.max(28, distance / pixelsPerSecond);
    track.style.animationDuration = `${seconds}s`;
  }

  function duplicateForLoop(track, html) {
    track.innerHTML = html + html;
    requestAnimationFrame(() => setMarqueeSpeed(track, 22));
  }

  updateTicker = async function () {
    originalUpdateTicker();

    const breakingTrack = document.getElementById("tickerTrack");
    if (breakingTrack) {
      requestAnimationFrame(() => setMarqueeSpeed(breakingTrack, 28));
    }

    const track = document.getElementById("heroHeadlinesTrack");
    if (!track) return;

    const currentToken = ++renderToken;
    const latest = (Array.isArray(stories) ? stories : []).slice(0, 12);

    if (!latest.length) {
      track.innerHTML = "<span>এই মুহূর্তে কোনো খবর পাওয়া যায়নি</span>";
      return;
    }

    track.innerHTML = "<span>সব খবরের বাংলা শিরোনাম তৈরি হচ্ছে…</span>";
    const translated = await Promise.all(
      latest.map(item => translateToBangla(item.title || ""))
    );
    if (currentToken !== renderToken) return;

    const lines = translated.filter(Boolean).map(value => {
      const safe = String(value).replace(/[&<>"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      })[ch]);
      return `<span>◆ ${safe}</span>`;
    });

    if (lines.length) {
      duplicateForLoop(track, lines.join(""));
    } else {
      track.innerHTML = "<span>বাংলা শিরোনাম পাওয়া যায়নি</span>";
    }
  };

  // Recalculate durations when the layout changes.
  window.addEventListener("resize", () => {
    setMarqueeSpeed(document.getElementById("tickerTrack"), 28);
    setMarqueeSpeed(document.getElementById("heroHeadlinesTrack"), 22);
  });
})();
