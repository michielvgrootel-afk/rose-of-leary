// Shared by the public page and the admin page.
window.RoseOfLeary = (() => {
  // Assembled at runtime to keep the address out of reach of simple scrapers.
  const REPORT_EMAIL = ['michielvgrootel', 'gmail.com'].join('@');

  // Summer holidays don't count: 1 July 00:00 to 1 September 00:00, Amsterdam time
  // (which is always summer time, UTC+2, in those months).
  function summer(year) {
    return [Date.UTC(year, 5, 30, 22), Date.UTC(year, 7, 31, 22)];
  }

  function inSummer(t) {
    const [start, end] = summer(new Date(t).getUTCFullYear());
    return t >= start && t < end;
  }

  // Milliseconds from start to end, leaving out any time inside a summer holiday.
  function countedMs(start, end) {
    if (!(end > start)) return 0;
    let total = end - start;
    for (let y = new Date(start).getUTCFullYear(); y <= new Date(end).getUTCFullYear(); y++) {
      const [s, e] = summer(y);
      total -= Math.max(0, Math.min(end, e) - Math.max(start, s));
    }
    return total;
  }

  // Every stretch between two mentions, plus the one still running, longest first.
  function streaks(history, now) {
    const times = history.map(m => Date.parse(m.at)).filter(Number.isFinite).sort((a, b) => a - b);
    return times
      .map((start, i) => {
        const current = i === times.length - 1;
        const end = current ? now : times[i + 1];
        return { start, end, current, ms: countedMs(start, end) };
      })
      .sort((a, b) => b.ms - a.ms);
  }

  function formatShort(ms) {
    const mins = Math.floor(ms / 60000);
    const d = Math.floor(mins / 1440);
    const h = Math.floor((mins % 1440) / 60);
    const m = mins % 60;
    if (d) return `${d}d ${h}h`;
    if (h) return `${h}h ${m}m`;
    return `${m}m`;
  }

  return { REPORT_EMAIL, inSummer, countedMs, streaks, formatShort };
})();
