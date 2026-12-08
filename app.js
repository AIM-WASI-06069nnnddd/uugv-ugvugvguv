// Biddit+ — hackathon prototype
// Sections: 1) state  2) smart search  3) bid advisor  4) friends  5) rendering

/* ---------- 1. STATE (saved in the browser so a refresh keeps your plan) ---------- */
const byId = Object.fromEntries(COURSES.map((c) => [c.id, c]));
const saved = JSON.parse(localStorage.getItem("bidditPlus") || "{}");
const state = {
  bids: saved.bids || {},          // { courseId: points }
  friends: saved.friends || [],    // [{ name, courses: [ids], bids: {} }]
  name: saved.name || "",
  stars: saved.stars || [],      // must-have course ids
};
function save() {
  localStorage.setItem("bidditPlus", JSON.stringify(state));
}

/* ---------- 2. SMART SEARCH: turns plain words into filters ---------- */
const DAYS = { monday: "Mon", mon: "Mon", tuesday: "Tue", tue: "Tue", wednesday: "Wed", wed: "Wed",
               thursday: "Thu", thu: "Thu", friday: "Fri", fri: "Fri" };
const AREAS = [
  [/financ/, "Finance"], [/market|brand/, "Marketing"], [/data|machine|python|\bml\b|\bai\b|analytics|coding/, "Data Science"],
  [/sustain|climate|green|circular/, "Sustainability"], [/econ/, "Economics"], [/\blaw\b|legal/, "Law"],
  [/startup|entrepreneur|venture|founder/, "Entrepreneurship"], [/lead|negotiat|ethic/, "Leadership"],
  [/strateg|consult/, "Strategy"],
];

function parseQuery(raw) {
  const q = " " + raw.toLowerCase() + " ";
  const f = { areas: new Set(), noDays: new Set(), onlyDays: new Set(), labels: [] };

  for (const [re, area] of AREAS) if (re.test(q)) f.areas.add(area);

  // days: "no friday", "not on fridays", "fridays off", "free friday" -> exclude; plain "friday" -> only
  for (const [word, day] of Object.entries(DAYS)) {
    const re = new RegExp(`\\b${word}s?\\b`);
    if (!re.test(q)) continue;
    const neg = new RegExp(`(no|not|without|avoid|free|except)\\s+(on\\s+)?${word}s?\\b|\\b${word}s?\\s+(off|free)`);
    (neg.test(q) ? f.noDays : f.onlyDays).add(day);
  }

  let m;
  if ((m = q.match(/(under|less than|below|<)\s*(\d+)\s*ects/))) f.ectsMax = Number(m[2]) - 1;
  else if ((m = q.match(/(max|maximum|up to|at most|<=)\s*(\d+)\s*ects/))) f.ectsMax = Number(m[2]);
  if ((m = q.match(/(at least|min|minimum|over|more than|>=?)\s*(\d+)\s*ects/))) f.ectsMin = Number(m[2]) + (/over|more than|>(?!=)/.test(m[1]) ? 1 : 0);
  if ((m = q.match(/\b(\d+)\s*ects/)) && f.ectsMax === undefined && f.ectsMin === undefined) f.ectsExact = Number(m[1]);

  if (/english|\ben\b/.test(q)) f.lang = "EN";
  if (/german|deutsch|\bde\b/.test(q)) f.lang = "DE";
  if (/morning/.test(q)) f.time = "morning";
  if (/afternoon|evening/.test(q)) f.time = "afternoon";
  if (/cheap|easy to get|easy|low demand|not popular|safe/.test(q)) f.cheap = true;
  if (/popular|competitive|hot|in demand/.test(q) && !/not popular/.test(q)) f.popular = true;

  // human-readable "understood" chips
  f.areas.forEach((a) => f.labels.push(a));
  f.onlyDays.forEach((d) => f.labels.push(`on ${d}`));
  f.noDays.forEach((d) => f.labels.push(`no ${d}`));
  if (f.ectsMax !== undefined) f.labels.push(`≤ ${f.ectsMax} ECTS`);
  if (f.ectsMin !== undefined) f.labels.push(`≥ ${f.ectsMin} ECTS`);
  if (f.ectsExact !== undefined) f.labels.push(`${f.ectsExact} ECTS`);
  if (f.lang) f.labels.push(f.lang === "EN" ? "English" : "German");
  if (f.time) f.labels.push(f.time === "morning" ? "mornings" : "afternoons");
  if (f.cheap) f.labels.push("easy to get");
  if (f.popular) f.labels.push("most popular");

  // leftover words are matched against course titles
  // (words that already picked a subject area, like "finance" or "data", are not reused here)
  f.words = raw.toLowerCase().split(/[^a-zäöü&]+/)
    .filter((w) => w.length > 3 && !STOP.has(w) && !AREAS.some(([re]) => re.test(" " + w + " ")));
  return f;
}
const STOP = new Set(["with", "without", "under", "less", "than", "below", "maximum", "most", "least",
  "english", "german", "deutsch", "morning", "mornings", "afternoon", "afternoons", "evening", "ects",
  "cheap", "easy", "popular", "competitive", "demand", "courses", "course", "classes", "class", "want",
  "something", "about", "only", "free", "avoid", "except", "minimum", "more", "over", "safe",
  ...Object.keys(DAYS), ...Object.keys(DAYS).map((d) => d + "s")]);

function avg(arr) { return arr.reduce((a, b) => a + b, 0) / arr.length; }

function searchCourses(raw) {
  const f = parseQuery(raw);
  let list = COURSES.filter((c) => {
    if (f.areas.size && !f.areas.has(c.area)) return false;
    if (f.noDays.has(c.day)) return false;
    if (f.onlyDays.size && !f.onlyDays.has(c.day)) return false;
    if (f.ectsMax !== undefined && c.ects > f.ectsMax) return false;
    if (f.ectsMin !== undefined && c.ects < f.ectsMin) return false;
    if (f.ectsExact !== undefined && c.ects !== f.ectsExact) return false;
    if (f.lang && c.lang !== f.lang) return false;
    if (f.time === "morning" && c.start >= "12:00") return false;
    if (f.time === "afternoon" && c.start < "12:00") return false;
    if (f.cheap && avg(c.pastPrices) >= 100) return false;
    return true;
  });
  // title words: only narrow the list if at least one course matches them
  if (f.words.length) {
    const hits = list.filter((c) => f.words.some((w) => c.title.toLowerCase().includes(w)));
    if (hits.length) {
      list = hits;
      f.labels.push(...f.words.filter((w) => hits.some((c) => c.title.toLowerCase().includes(w))).map((w) => `"${w}"`));
    }
  }
  if (f.popular) list.sort((a, b) => avg(b.pastPrices) - avg(a.pastPrices));
  else if (f.cheap) list.sort((a, b) => avg(a.pastPrices) - avg(b.pastPrices));
  return { list, labels: f.labels };
}

/* ---------- 3. BID ADVISOR ---------- */
// Treat the next price as roughly normally distributed around past prices.
function erf(x) { // Abramowitz–Stegun approximation
  const s = Math.sign(x); x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}
function priceModel(c) {
  const p = c.pastPrices;
  const mean = avg(p);
  const sd = Math.sqrt(avg(p.map((x) => (x - mean) ** 2)));
  return { mean, sd: Math.max(sd, mean * 0.15, 10), max: Math.max(...p) };
}
function chance(c, bid) {
  bid = Number(bid) || 0;
  const { mean, sd, max } = priceModel(c);
  if (max === 0) return bid >= 1 ? 0.97 : 0.85;          // never full in the past
  const z = (bid - mean) / sd;
  const p = 0.5 * (1 + erf(z / Math.SQRT2));
  return Math.min(0.98, Math.max(0.02, p));
}
function chanceInfo(p) {
  if (p >= 0.75) return { text: "Likely", color: "var(--good)" };
  if (p >= 0.4) return { text: "50 / 50", color: "var(--mid)" };
  return { text: "Unlikely", color: "var(--bad)" };
}

// "Suggest best bids": spread the budget to get the highest total chance.
function optimizeBids() {
  const ids = Object.keys(state.bids);
  if (!ids.length) return;
  const bids = Object.fromEntries(ids.map((id) => [id, 1]));
  let left = POINT_BUDGET - ids.length;
  const STEP = 10;
  while (left >= STEP) {
    let best = null;
    for (const id of ids) {
      const c = byId[id];
      const weight = state.stars.includes(id) ? 4 : 1; // must-haves count 4x
      const now = chance(c, bids[id]);
      for (let k = 1; k * STEP <= left; k++) {
        const gain = (weight * (chance(c, bids[id] + k * STEP) - now)) / (k * STEP);
        if (!best || gain > best.gain) best = { id, add: k * STEP, gain };
      }
    }
    if (!best || best.gain < 0.0002) break; // extra points no longer help
    bids[best.id] += best.add;
    left -= best.add;
  }
  state.bids = bids;
  save();
  render();
  flash("optimize");
}

function minutes(t) { const [h, m] = t.split(":").map(Number); return h * 60 + m; }
function overlaps(a, b) {
  return a.day === b.day && minutes(a.start) < minutes(b.end) && minutes(b.start) < minutes(a.end);
}
function findClashes(ids) {
  const clashes = [];
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++)
      if (overlaps(byId[ids[i]], byId[ids[j]])) clashes.push([ids[i], ids[j]]);
  return clashes;
}

/* ---------- 4. PLAN WITH FRIENDS (no server: the plan lives in the link) ---------- */
function encodePlan(obj) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodePlan(str) {
  try {
    const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const obj = JSON.parse(decodeURIComponent(escape(atob(b64))));
    const courses = (Array.isArray(obj.c) ? obj.c : []).filter((id) => byId[id]);
    const bids = {};
    if (obj.b && typeof obj.b === "object")
      for (const id of courses) if (Number.isFinite(obj.b[id])) bids[id] = Math.max(0, Math.round(obj.b[id]));
    const name = String(obj.n || "A friend").slice(0, 30);
    return courses.length ? { name, courses, bids } : null;
  } catch { return null; }
}
function planFromLink(text) {
  const m = String(text).match(/#plan=([A-Za-z0-9_-]+)/);
  return m ? decodePlan(m[1]) : null;
}
function addFriend(friend) {
  state.friends = state.friends.filter((f) => f.name !== friend.name);
  state.friends.push(friend);
  save();
  render();
}
function shareLink() {
  const ids = Object.keys(state.bids);
  const payload = { n: state.name || "A friend", c: ids };
  if (document.getElementById("include-bids").checked) payload.b = state.bids;
  const base = location.href.split("#")[0];
  return `${base}#plan=${encodePlan(payload)}`;
}

/* ---------- 5. RENDERING ---------- */
const $ = (id) => document.getElementById(id);
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text; // textContent = safe against injected HTML
  return e;
}
function flash(id) {
  const b = $(id);
  b.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 300 });
}

function renderCatalog() {
  const { list, labels } = searchCourses($("search").value);
  const u = $("understood");
  u.replaceChildren();
  if ($("search").value.trim()) {
    u.append(el("span", "", labels.length ? "Understood:" : "Showing all courses"));
    labels.forEach((l) => u.append(el("span", "tag", l)));
    u.append(el("span", "", `· ${list.length} course${list.length === 1 ? "" : "s"}`));
  }

  const box = $("course-list");
  box.replaceChildren();
  if (!list.length) box.append(el("div", "empty", "No courses match. Try removing a filter."));
  for (const c of list) {
    const added = c.id in state.bids;
    const card = el("article", "course" + (added ? " added" : ""));
    card.append(el("h4", "", c.title));
    const meta = el("div", "meta");
    [c.area, `${c.ects} ECTS`, `${c.day} ${c.start}–${c.end}`, c.lang].forEach((t) => meta.append(el("span", "pill", t)));
    card.append(meta);

    const max = Math.max(...c.pastPrices, 1);
    const bars = el("div", "bars");
    bars.title = "Points needed in the last 3 semesters";
    c.pastPrices.forEach((p) => { const b = el("div"); b.style.height = `${Math.max(8, (p / Math.max(max, 600)) * 100)}%`; bars.append(b); });
    card.append(bars);
    card.append(el("div", "prices", `Past prices: ${c.pastPrices.join(" · ")} pts`));

    const fr = state.friends.filter((f) => f.courses.includes(c.id));
    if (fr.length) {
      const tags = el("div", "friend-tags");
      fr.forEach((f) => tags.append(el("span", "friend-tag", `👥 ${f.name}`)));
      card.append(tags);
    }

    const btn = el("button", "btn" + (added ? "" : " primary"), added ? "✓ Added — remove" : "+ Add to my bids");
    btn.onclick = () => {
      if (added) delete state.bids[c.id];
      else state.bids[c.id] = Math.round(priceModel(c).mean);
      save();
      render();
    };
    card.append(btn);
    box.append(card);
  }
}

function renderPlan() {
  const ids = Object.keys(state.bids);
  const used = ids.reduce((s, id) => s + (Number(state.bids[id]) || 0), 0);
  const ects = ids.reduce((s, id) => s + byId[id].ects, 0);
  $("points-used").textContent = used;
  $("points-budget").textContent = POINT_BUDGET;
  $("ects-total").textContent = ects;
  const fill = $("budget-fill");
  fill.style.width = `${Math.min(100, (used / POINT_BUDGET) * 100)}%`;
  fill.classList.toggle("over", used > POINT_BUDGET);

  const clashes = findClashes(ids);
  const clashIds = new Set(clashes.flat());
  const w = $("warnings");
  w.replaceChildren();
  if (used > POINT_BUDGET) w.append(el("div", "warn bad", `⚠️ You're ${used - POINT_BUDGET} points over budget. Try "Suggest best bids".`));
  clashes.forEach(([a, b]) => w.append(el("div", "warn bad", `⏰ Time clash: ${byId[a].title} and ${byId[b].title} (${byId[a].day})`)));
  const hopeless = ids.filter((id) => chance(byId[id], state.bids[id]) < 0.1);
  if (ids.length && used < POINT_BUDGET && hopeless.length)
    w.append(el("div", "warn", `💡 ${POINT_BUDGET - used} points left, but not enough for ${hopeless.map((id) => byId[id].title).join(" / ")}. Swap one for a cheaper course?`));
  else if (ids.length && used < POINT_BUDGET * 0.6)
    w.append(el("div", "warn", `💡 ${POINT_BUDGET - used} points still unused.`));

  const list = $("plan-list");
  list.replaceChildren();
  if (!ids.length) {
    list.append(el("div", "plan-empty", "Add courses from the left to start planning your bids."));
    return;
  }
  for (const id of ids) {
    const c = byId[id];
    const bid = Number(state.bids[id]) || 0;
    const p = chance(c, bid);
    const info = chanceInfo(p);
    const { max } = priceModel(c);

    const row = el("div", "bid" + (clashIds.has(id) ? " clash" : ""));
    const top = el("div", "bid-top");
    const starred = state.stars.includes(id);
    const star = el("button", "btn star" + (starred ? " on" : ""), starred ? "★" : "☆");
    star.title = starred ? "Must-have (click to unmark)" : "Mark as must-have";
    star.onclick = () => {
      state.stars = starred ? state.stars.filter((x) => x !== id) : [...state.stars, id];
      save(); render();
    };
    const name = el("strong", "", c.title);
    const left = el("div", "bid-name");
    left.append(star, name);
    top.append(left);
    const rm = el("button", "btn remove", "✕");
    rm.title = "Remove";
    rm.onclick = () => { delete state.bids[id]; state.stars = state.stars.filter((x) => x !== id); save(); render(); };
    top.append(rm);
    row.append(top);
    row.append(el("div", "bid-sub", `${c.day} ${c.start}–${c.end} · ${c.ects} ECTS`));

    const r = el("div", "bid-row");
    const input = el("input");
    input.type = "number"; input.min = 0; input.step = 10; input.value = bid;
    input.setAttribute("aria-label", `Bid for ${c.title}`);
    input.oninput = () => { state.bids[id] = Math.max(0, Math.round(Number(input.value) || 0)); save(); renderLive(); };
    input.onchange = () => render();
    r.append(input);
    const ch = el("div", "chance");
    const bar = el("div", "chance-bar");
    const barFill = el("div");
    barFill.style.width = `${Math.round(p * 100)}%`;
    barFill.style.background = info.color;
    bar.append(barFill);
    ch.append(bar);
    const lbl = el("div", "chance-label", `${Math.round(p * 100)}% chance · ${info.text}`);
    lbl.style.color = info.color;
    ch.append(lbl);
    r.append(ch);
    row.append(r);

    let advice = "";
    if (max === 0) advice = "Never full before — bid low and save points.";
    else if (bid > max * 1.4 && bid - max > 50) advice = `Probably overpaying: the highest past price was ${max}.`;
    else if (p < 0.1 && priceModel(c).mean > POINT_BUDGET - (used - bid))
      advice = `Can't afford this with your other picks (usually ~${Math.round(priceModel(c).mean)} pts). Drop it or another course.`;
    else if (p < 0.4) advice = `Past prices: ${c.pastPrices.join(", ")}. Bid ~${Math.ceil(priceModel(c).mean / 10) * 10}+ for a fair chance.`;
    if (advice) row.append(el("div", "advice", advice));
    list.append(row);
  }
}

// While typing a bid, update numbers without rebuilding the input you're typing in
function renderLive() {
  const ids = Object.keys(state.bids);
  const used = ids.reduce((s, id) => s + (Number(state.bids[id]) || 0), 0);
  $("points-used").textContent = used;
  const fill = $("budget-fill");
  fill.style.width = `${Math.min(100, (used / POINT_BUDGET) * 100)}%`;
  fill.classList.toggle("over", used > POINT_BUDGET);
  document.querySelectorAll(".bid").forEach((row, i) => {
    const c = byId[ids[i]];
    if (!c) return;
    const p = chance(c, state.bids[ids[i]]);
    const info = chanceInfo(p);
    const f = row.querySelector(".chance-bar div");
    f.style.width = `${Math.round(p * 100)}%`;
    f.style.background = info.color;
    const l = row.querySelector(".chance-label");
    l.textContent = `${Math.round(p * 100)}% chance · ${info.text}`;
    l.style.color = info.color;
  });
}

function renderFriends() {
  const box = $("friends");
  box.replaceChildren();
  for (const f of state.friends) {
    const row = el("div", "friend");
    const shared = f.courses.filter((id) => id in state.bids).length;
    row.append(el("span", "", `👥 ${f.name} · ${f.courses.length} courses · ${shared} in common`));
    const rm = el("button", "btn remove", "✕");
    rm.onclick = () => { state.friends = state.friends.filter((x) => x !== f); save(); render(); };
    row.append(rm);
    box.append(row);
  }
}

function render() {
  renderCatalog();
  renderPlan();
  renderFriends();
}

/* ---------- WIRING ---------- */
$("search").addEventListener("input", renderCatalog);
document.querySelectorAll(".chip-btn").forEach((b) => b.addEventListener("click", () => {
  $("search").value = b.dataset.q;
  renderCatalog();
}));
$("optimize").addEventListener("click", optimizeBids);
$("my-name").value = state.name;
$("my-name").addEventListener("input", (e) => { state.name = e.target.value.slice(0, 30); save(); });

$("share").addEventListener("click", async () => {
  if (!Object.keys(state.bids).length) { $("share-msg").textContent = "Add some courses first."; return; }
  const link = shareLink();
  try {
    await navigator.clipboard.writeText(link);
    $("share-msg").textContent = "Link copied! Send it to your friends.";
  } catch {
    $("share-msg").textContent = link; // fallback: show it so it can be copied by hand
  }
});
$("add-friend").addEventListener("click", () => {
  const f = planFromLink($("friend-link").value);
  if (!f) { $("share-msg").textContent = "That doesn't look like a Biddit+ link."; return; }
  addFriend(f);
  $("friend-link").value = "";
  $("share-msg").textContent = `Added ${f.name}'s plan.`;
});

// Opened someone's share link? Show a banner and add them as a friend.
const incoming = planFromLink(location.hash);
if (incoming) {
  addFriend(incoming);
  const banner = $("friend-banner");
  banner.hidden = false;
  banner.textContent = `👋 You're viewing ${incoming.name}'s plan (${incoming.courses.length} courses). Their courses are marked with 👥 — add the same ones to take them together.`;
  history.replaceState(null, "", location.pathname + location.search);
}

render();
