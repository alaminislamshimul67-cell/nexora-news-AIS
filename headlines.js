// Adds a second Bengali headline strip inside the hero area.
// The existing top BREAKING ticker and all other app behavior remain unchanged.
(function () {
  if (typeof updateTicker !== "function" || typeof translateToBangla !== "function") return;

  const originalUpdateTicker = updateTicker;
  let renderToken = 0;

  updateTicker = async function () {
    originalUpdateTicker();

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

    const lines = translated
      .filter(Boolean)
      .map(text => `<span>◆ ${String(text).replace(/[&<>\"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      })[ch])}</span>`);

    track.innerHTML = lines.length
      ? lines.concat(lines).join("")
      : "<span>বাংলা শিরোনাম পাওয়া যায়নি</span>";
  };
})();
