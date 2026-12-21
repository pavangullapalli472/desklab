"use strict";
{
const KEY = "desklab-v1";
const view = document.getElementById("view");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PRI = ["", "1 - Critical", "2 - High", "3 - Moderate", "4 - Low", "5 - Planning"];
const SLA_HOURS = [0, 4, 8, 24, 72, 120];
const LEVELS = { 1: "1 - High", 2: "2 - Medium", 3: "3 - Low" };

const TYPES = {
  incident: { label: "Incident", plural: "Incidents", prefix: "INC", start: 10100, states: ["New", "In Progress", "On Hold", "Resolved", "Closed", "Canceled"] },
  request: { label: "Request", plural: "Requests", prefix: "REQ", start: 20100, states: ["Open", "Pending", "Work in Progress", "Closed Complete", "Closed Incomplete"] },
  change: { label: "Change", plural: "Changes", prefix: "CHG", start: 30100, states: ["New", "Assess", "Authorize", "Scheduled", "Implement", "Review", "Closed", "Canceled"] },
  problem: { label: "Problem", plural: "Problems", prefix: "PRB", start: 40100, states: ["New", "Assess", "Root Cause Analysis", "Fix in Progress", "Resolved", "Closed"] }
};
const DONE = ["Resolved", "Closed", "Canceled", "Closed Complete", "Closed Incomplete"];
const LABEL = { caller: "Caller", short: "Short description", desc: "Description", category: "Category", subcategory: "Subcategory", ci: "Configuration item", impact: "Impact", urgency: "Urgency", priority: "Priority", state: "State", hold: "On hold reason", group: "Assignment group", assignee: "Assigned to", parent: "Parent incident", rcode: "Resolution code", rnotes: "Resolution notes", approval: "Approval", ctype: "Change type", risk: "Risk", window: "Planned window", plan: "Implementation plan", backout: "Backout plan", test: "Test plan", workaround: "Workaround" };

/* ---------- storage ---------- */
let S;
const fresh = () => ({
  recs: SEED.map((r, i) => ({ ...r, opened: Date.now() - (i ? (SEED.length - i) * 36e5 * 5 : 6e5), log: [] })),
  prog: {}, n: { incident: 0, request: 0, change: 0, problem: 0 }
});
const load = () => {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.recs && d.prog && d.n) return d; } catch (e) { /* storage unavailable */ }
  return fresh();
};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* carry on in memory */ } };
S = load();

/* ---------- helpers ---------- */
const priority = r => r.impact && r.urgency ? Math.min(5, Number(r.impact) + Number(r.urgency) - 1) : 0;
const find = num => S.recs.find(r => r.number === num);
const scen = id => SCENARIOS.find(s => s.id === id);
const when = t => new Date(t).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
let toastTimer;
const toast = m => { const t = document.getElementById("toast"); t.textContent = m; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.textContent = "", 3000); };
const go = h => { if (location.hash === "#" + h) render(); else location.hash = h; };

function create(type, init, sid) {
  const T = TYPES[type];
  const number = T.prefix + String(T.start + ++S.n[type]).padStart(7, "0");
  const r = { type, number, state: T.states[0], opened: Date.now(), log: [], ...init };
  if (sid) r.sid = sid;
  S.recs.unshift(r);
  save();
  return r;
}

/* ---------- home ---------- */
let level = "All";
function home() {
  const done = SCENARIOS.filter(s => S.prog[s.id]?.best != null);
  const avg = done.length ? Math.round(done.reduce((a, s) => a + S.prog[s.id].best, 0) / done.length) + "%" : "-";
  const list = SCENARIOS.filter(s => level === "All" || s.level === level);
  view.innerHTML = `
  <div class="hero"><div><h1>Work the queue</h1><p>Pick a scenario, investigate, fill in the ticket and submit it for a scored review. All people and companies are fictional.</p></div>
  <div class="figs"><div><b>${done.length}/${SCENARIOS.length}</b>reviewed</div><div><b>${avg}</b>average best score</div></div></div>
  <div class="chips" role="group" aria-label="Filter by level">${["All", "Starter", "Core", "Advanced"].map(l => `<button data-level="${l}" aria-pressed="${l === level}">${l}</button>`).join("")}</div>
  <ul class="scen">${list.map(s => {
    const p = S.prog[s.id], open = p?.number && !p.reviewed;
    return `<li><span class="small dim">${s.level}</span><div><h3>${esc(s.title)}</h3><p>${TYPES[s.type].label}</p></div>
    <span class="mono">${p?.best != null ? p.best + "%" : ""}</span>
    <button data-start="${s.id}" class="${open ? "pri" : ""}" aria-label="${open ? "Continue" : p ? "Try again" : "Start"}: ${esc(s.title)}">${open ? "Continue" : p ? "Try again" : "Start"}</button></li>`;
  }).join("")}</ul>
  <div class="row" style="margin-top:24px"><button id="reset">Reset all progress</button></div>`;
  view.querySelectorAll("[data-level]").forEach(b => b.onclick = () => { level = b.dataset.level; home(); view.querySelector(`[data-level="${level}"]`).focus(); });
  view.querySelectorAll("[data-start]").forEach(b => b.onclick = () => start(b.dataset.start));
  const reset = document.getElementById("reset");
  reset.onclick = () => {
    if (!reset.dataset.sure) { reset.dataset.sure = 1; reset.textContent = "Press again to erase everything"; return; }
    S = fresh(); save(); home(); toast("Progress reset");
  };
}

function start(id) {
  const s = scen(id), p = S.prog[id];
  if (p?.number && !p.reviewed && find(p.number)) return go("r-" + p.number);
  if (p?.number) S.recs = S.recs.filter(r => r.number !== p.number);
  const r = create(s.type, s.record, id);
  S.prog[id] = { ...(p || {}), number: r.number, checks: [], reviewed: false, result: null };
  save();
  go("r-" + r.number);
}

/* ---------- lists ---------- */
const lists = {};
const value = (r, f) => f === "priority" ? String(priority(r) || "") : f === "active" ? String(!DONE.includes(r.state)) : String(r[f] ?? "");
const FIELDS = ["number", "priority", "active", ...Object.keys(LABEL)];
function runQuery(q, rows) {
  if (!q.trim()) return { rows };
  const conds = [];
  for (const part of q.split("^").map(x => x.trim()).filter(Boolean)) {
    const m = part.match(/^([a-z]+)\s*(ISNOTEMPTY|ISEMPTY|STARTSWITH|LIKE|!=|=)\s*(.*)$/);
    if (!m) {
      if (q.includes("^") || /[=]/.test(part)) return { rows: [], error: `Can't read "${part}". Try something like priority=1^group=Service Desk` };
      const t = part.toLowerCase();
      conds.push(r => [r.number, r.short, r.desc, r.caller, r.ci, r.group, r.assignee].join(" ").toLowerCase().includes(t));
      continue;
    }
    const [, f, op, raw] = m, v = raw.toLowerCase();
    if (!FIELDS.includes(f)) return { rows: [], error: `There's no field called "${f}". The Help page lists the field names.` };
    conds.push(r => {
      const x = value(r, f).toLowerCase();
      return op === "=" ? x === v : op === "!=" ? x !== v : op === "LIKE" ? x.includes(v) : op === "STARTSWITH" ? x.startsWith(v) : op === "ISEMPTY" ? !x : !!x;
    });
  }
  return { rows: rows.filter(r => conds.every(c => c(r))) };
}

function listView(type) {
  const T = TYPES[type], L = lists[type] ||= { q: "active=true", sort: "number", dir: -1 };
  const cols = type === "change" ? ["number", "short", "ctype", "risk", "state", "group"] : type === "request" ? ["number", "short", "caller", "approval", "state", "group"] : ["number", "short", ...(type === "incident" ? ["caller"] : ["ci"]), "priority", "state", "group"];
  const res = runQuery(L.q, S.recs.filter(r => r.type === type));
  const rows = [...res.rows].sort((a, b) => value(a, L.sort).localeCompare(value(b, L.sort), undefined, { numeric: true }) * L.dir);
  const name = c => c === "number" ? "Number" : LABEL[c];
  view.innerHTML = `<div class="row between"><h1>${T.plural}</h1><button id="new" class="pri">New ${T.label.toLowerCase()}</button></div>
  <form class="q" id="qf"><label>Search text or query<input id="q" value="${esc(L.q)}" autocomplete="off" spellcheck="false"></label><button style="align-self:end">Run</button><button type="button" id="all" style="align-self:end">Show all</button></form>
  ${res.error ? `<p class="err">${esc(res.error)}</p>` : `<p class="small dim">${rows.length} ${rows.length === 1 ? "record" : "records"}</p>`}
  <table><thead><tr>${cols.map(c => `<th aria-sort="${L.sort === c ? (L.dir > 0 ? "ascending" : "descending") : "none"}"><button data-sort="${c}">${name(c)}${L.sort === c ? (L.dir > 0 ? " ↑" : " ↓") : ""}</button></th>`).join("")}</tr></thead>
  <tbody>${rows.map(r => `<tr>${cols.map(c => {
    if (c === "number") return `<td class="mono" data-l="Number"><a href="#r-${r.number}">${r.number}</a></td>`;
    if (c === "priority") return `<td data-l="Priority"><span class="p${priority(r)}">${PRI[priority(r)] || "Not set"}</span></td>`;
    return `<td data-l="${name(c)}"><span>${esc(r[c] || "Not set")}</span></td>`;
  }).join("")}</tr>`).join("")}</tbody></table>
  ${!rows.length && !res.error ? `<p style="margin-top:20px">Nothing matches. Choose Show all to clear the query, or start a scenario from the home page.</p>` : ""}`;
  document.getElementById("qf").onsubmit = e => { e.preventDefault(); L.q = document.getElementById("q").value; listView(type); document.getElementById("q").focus(); };
  document.getElementById("all").onclick = () => { L.q = ""; listView(type); };
  document.getElementById("new").onclick = () => go("r-" + create(type, {}).number);
  view.querySelectorAll("[data-sort]").forEach(b => b.onclick = () => { const c = b.dataset.sort; L.dir = L.sort === c ? -L.dir : 1; L.sort = c; listView(type); view.querySelector(`[data-sort="${c}"]`).focus(); });
}

/* ---------- record form ---------- */
const opts = (list, v, blank = "None") => `<option value="">${blank}</option>` + list.map(o => { const [k, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(k)}"${k === v ? " selected" : ""}>${esc(t)}</option>`; }).join("");
const sel = (f, list, v, req) => `<label><span class="${req ? "req" : ""}">${LABEL[f]}</span><select id="f-${f}" data-f="${f}">${opts(list, v)}</select></label>`;
const inp = (f, v, req, cls = "") => `<label class="${cls}"><span class="${req ? "req" : ""}">${LABEL[f]}</span><input id="f-${f}" data-f="${f}" value="${esc(v)}"${f === "parent" ? ' list="incs"' : ""}></label>`;
const area = (f, v, req) => `<label class="wide"><span class="${req ? "req" : ""}">${LABEL[f]}</span><textarea id="f-${f}" data-f="${f}">${esc(v)}</textarea></label>`;
let formError = "";

function recordView(num) {
  const r = find(num);
  if (!r) { view.innerHTML = `<h1>Record not found</h1><p>It may have been cleared when a scenario was restarted.</p><a class="btn" href="#home">Back to scenarios</a>`; return; }
  const d = { ...r, ...(r.draft || {}) }, T = TYPES[r.type], s = r.sid && scen(r.sid), p = s && S.prog[s.id];
  const inc = r.type === "incident", chg = r.type === "change", prb = r.type === "problem", rq = r.type === "request";
  const pr = priority(d), lv = Object.entries(LEVELS), cis = DATA.cis.map(c => c[0]);
  view.innerHTML = `
  <div class="row between"><div><span class="mono dim">${r.number}</span><h1>${esc(d.short || "New " + T.label.toLowerCase())}</h1></div>
  <div class="row"><button id="update">Update</button>${s ? (p.reviewed ? `<button class="pri" id="again">Try again</button>` : `<button class="pri" id="submit">Submit for review</button>`) : ""}</div></div>
  ${formError ? `<p class="err" role="alert">${esc(formError)}</p>` : ""}
  ${s ? `<div class="brief"><b>${esc(s.title)}</b><p>${esc(s.brief)}</p></div>` : ""}
  ${p?.reviewed && p.result ? review(s, p) : ""}
  <div class="work"><form id="form" autocomplete="off">
    <div class="form">
    ${inc || rq ? sel("caller", [...DATA.callers, "Mina Torres"], d.caller, 1) : ""}
    ${sel("state", T.states, d.state)}
    ${inc && d.state === "On Hold" ? sel("hold", DATA.holdReasons, d.hold, 1) : ""}
    ${inc ? sel("category", Object.keys(DATA.categories), d.category) + sel("subcategory", DATA.categories[d.category] || [], d.subcategory) : ""}
    ${rq ? sel("approval", ["Not Yet Requested", "Requested", "Approved", "Rejected"], d.approval) : ""}
    ${chg ? sel("ctype", ["Standard", "Normal", "Emergency"], d.ctype) + sel("risk", ["Low", "Moderate", "High"], d.risk) + inp("window", d.window) : ""}
    ${!rq ? sel("ci", cis, d.ci) : ""}
    ${inc || prb ? sel("impact", lv, d.impact) + sel("urgency", lv, d.urgency) + `<label>Priority (calculated)<input id="f-priority" readonly value="${PRI[pr] || "Set impact and urgency"}"></label>` : ""}
    ${sel("group", Object.keys(DATA.groups), d.group)}
    ${sel("assignee", DATA.groups[d.group] || [], d.assignee)}
    ${inc ? inp("parent", d.parent) : ""}
    ${inp("short", d.short, 1, "wide")}
    ${area("desc", d.desc)}
    ${chg ? area("plan", d.plan) + area("backout", d.backout) + area("test", d.test) : ""}
    ${prb ? area("workaround", d.workaround) : ""}
    ${inc && ["Resolved", "Closed"].includes(d.state) ? sel("rcode", DATA.resolutionCodes, d.rcode, 1) + area("rnotes", d.rnotes, 1) : ""}
    </div>
    <datalist id="incs">${S.recs.filter(x => x.type === "incident" && x !== r).map(x => `<option value="${x.number}">${esc(x.short)}</option>`).join("")}</datalist>
    <h2 class="sect">Notes</h2>
    <div class="form">
      <label class="wide">Work notes (IT staff only)<textarea id="f-wn" data-f="wn">${esc(d.wn)}</textarea></label>
      ${chg || prb ? "" : `<label class="wide">Additional comments (the caller sees these)<textarea id="f-cm" data-f="cm">${esc(d.cm)}</textarea></label>`}
    </div>
    <h2 class="sect">Activity</h2>
    <ul class="log">${[...r.log].reverse().map(l => `<li><b>${esc(l.kind)}, ${when(l.t)}</b>${esc(l.text)}</li>`).join("")}<li><b>Opened, ${when(r.opened)}</b>${T.label} created</li></ul>
  </form>
  <aside>
    ${s ? `<section><h2>Investigate</h2><p class="small dim">Choose what you'd really do. Some options cost points.</p>${s.checks.map((c, i) => `<button class="chk" data-c="${i}" ${p.checks.includes(i) || p.reviewed ? "disabled" : ""}>${esc(c.t)}</button>${p.checks.includes(i) ? `<div class="ans" role="status">${esc(c.r)}</div>` : ""}`).join("")}</section>` : ""}
    ${inc ? `<section class="sla"><h2>Resolution target</h2><b id="sla"></b><span class="small dim" id="slat"></span></section>` : ""}
    <section><h2>Useful help</h2>${(inc ? [0, 2, 3] : chg ? [5] : [1, 2]).map(i => `<details><summary>${esc(KB[i][1])}</summary><div class="small">${esc(KB[i][2])}</div></details>`).join("")}</section>
  </aside></div>`;
  sla(r, d);

  const form = document.getElementById("form");
  form.onsubmit = e => e.preventDefault();
  const REDRAW = ["state", "category", "group", "impact", "urgency"];
  form.addEventListener("input", e => {
    const f = e.target.dataset.f; if (!f) return;
    r.draft = { ...(r.draft || {}), [f]: e.target.value };
    if (f === "category") r.draft.subcategory = "";
    if (f === "group") r.draft.assignee = "";
    save();
    if (REDRAW.includes(f)) { recordView(num); document.getElementById("f-" + f).focus(); }
  });
  document.getElementById("update").onclick = () => { if (commit(r)) { recordView(num); toast(r.number + " updated"); } else fail(num); };
  view.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
    const i = Number(b.dataset.c), c = s.checks[i];
    p.checks.push(i);
    r.log.push({ t: Date.now(), kind: "Investigation", text: c.t + "\n" + c.r });
    save(); recordView(num);
    view.querySelector(`[data-c="${i}"]`).nextElementSibling?.scrollIntoView({ block: "nearest" });
  });
  const sub = document.getElementById("submit");
  if (sub) sub.onclick = () => {
    if (!commit(r)) return fail(num);
    p.result = evaluate(s, r, p.checks); p.reviewed = true; p.best = Math.max(p.best ?? 0, p.result.score);
    save(); recordView(num); scrollTo(0, 0); toast("Review ready");
  };
  const again = document.getElementById("again");
  if (again) again.onclick = () => start(s.id);
}
function fail(num) { recordView(num); formError = ""; scrollTo(0, 0); }

function sla(r, d) {
  const el = document.getElementById("sla"); if (!el) return;
  const p = priority(d), note = document.getElementById("slat");
  if (!p) { el.textContent = "Not set"; note.textContent = "Set impact and urgency to start the target."; return; }
  if (DONE.includes(r.state)) { el.textContent = "Stopped"; note.textContent = "This ticket is no longer active."; return; }
  const held = (r.held || 0) + (r.state === "On Hold" && r.heldAt ? Date.now() - r.heldAt : 0);
  const left = r.opened + SLA_HOURS[p] * 36e5 + held - Date.now(), m = Math.floor(Math.abs(left) / 6e4);
  el.textContent = `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
  note.textContent = (left < 0 ? "over target" : "left") + (r.state === "On Hold" ? ", paused while on hold" : "") + `. Sample target for priority ${p}: ${SLA_HOURS[p]} hours.`;
}

/* Saves the draft, checks mandatory fields and writes the activity log. */
function commit(r) {
  const d = { ...r, ...(r.draft || {}) }, miss = [];
  if (["incident", "request"].includes(r.type) && !d.caller) miss.push("Caller");
  if (!d.short?.trim()) miss.push("Short description");
  if (r.type === "incident" && d.state === "On Hold" && !d.hold) miss.push("On hold reason");
  if (r.type === "incident" && ["Resolved", "Closed"].includes(d.state)) { if (!d.rcode) miss.push("Resolution code"); if (!d.rnotes?.trim()) miss.push("Resolution notes"); }
  if (miss.length) { formError = "Fill in before saving: " + miss.join(", ") + "."; return false; }
  formError = "";
  const now = Date.now(), changes = [], before = priority(r), wasHeld = r.state === "On Hold";
  for (const [f, v] of Object.entries(r.draft || {})) {
    if (f === "wn" || f === "cm" || (r[f] ?? "") === v) continue;
    const show = x => ["impact", "urgency"].includes(f) ? LEVELS[x] || "empty" : x || "empty";
    changes.push(`${LABEL[f]}: ${show(r[f])} to ${show(v)}`); r[f] = v;
  }
  if (priority(r) !== before) changes.push(`Priority: ${PRI[before] || "empty"} to ${PRI[priority(r)] || "empty"}`);
  if (!wasHeld && r.state === "On Hold") r.heldAt = now;
  if (wasHeld && r.state !== "On Hold" && r.heldAt) { r.held = (r.held || 0) + now - r.heldAt; r.heldAt = null; }
  if (changes.length) r.log.push({ t: now, kind: "Field changes", text: changes.join("\n") });
  if (d.wn?.trim()) r.log.push({ t: now, kind: "Work note", text: d.wn.trim() });
  if (d.cm?.trim()) r.log.push({ t: now, kind: "Comment to caller", text: d.cm.trim() });
  delete r.draft; delete r.wn; delete r.cm;
  save(); return true;
}

/* ---------- scoring ---------- */
function evaluate(s, r, checks) {
  const marks = []; let got = 0, max = 0;
  const add = (ok, pts, good, bad) => { max += pts; if (ok) got += pts; marks.push({ ok, text: ok ? good : bad }); };
  const shown = (f, v) => v instanceof RegExp ? "a time that avoids the calendar clash" : ["impact", "urgency"].includes(f) ? LEVELS[v] : v;
  for (const [key, want] of Object.entries(s.expect)) {
    const f = ["rstate", "cstate", "pstate"].includes(key) ? "state" : key, v = r[f] || "";
    const ok = want.some(w => w instanceof RegExp ? w.test(v) : w === v.trim());
    const mine = ["impact", "urgency"].includes(f) ? LEVELS[v] : v;
    add(ok, 3, `${LABEL[f]}: ${mine}`, `${LABEL[f]}: you had ${mine || "nothing"}, expected ${want.map(w => shown(f, w)).join(" or ")}`);
  }
  s.checks.forEach((c, i) => { if (c.must) add(checks.includes(i), 3, c.t, `Step missed: ${c.t}`); });
  add((r.short || "").trim().length >= 15 && r.short !== s.record.short, 2, "Clear short description", "Short description is too vague for someone else to find");
  if (s.type !== "problem") add(!!r.assignee, 2, "Assigned to a person", "Nobody is assigned");
  const text = k => r.log.filter(l => l.kind === k).map(l => l.text).join("\n");
  if (s.note) add(s.note[0].test(text("Work note") + "\n" + (r.rnotes || "")), 4, `Notes mention ${s.note[1]}`, `Notes should mention ${s.note[1]}`);
  if (s.comment) add(text("Comment to caller").length >= 40, 4, "Caller was updated", "The caller needs a clear update in Additional comments (at least a full sentence)");
  if (s.plans) ["plan", "backout", "test"].forEach(f => add((r[f] || "").trim().length >= 30, 3, `${LABEL[f]} filled in`, `${LABEL[f]} needs real steps`));
  if (s.workaround) add((r.workaround || "").trim().length >= 15, 3, "Workaround recorded", "Record the workaround so the desk can use it");
  let lost = 0;
  s.checks.forEach((c, i) => { if (c.bad && checks.includes(i)) { lost += 5; marks.push({ ok: false, text: `${c.t}. ${c.bad}` }); } });
  return { score: Math.max(0, Math.round((got - lost) / max * 100)), marks };
}
const review = (s, p) => `<section class="review" aria-label="Review"><div class="row"><span class="score">${p.result.score}%</span><h2>${p.result.score >= 85 ? "Ready for the real queue" : p.result.score >= 60 ? "Good base, a few gaps" : "Worth another try"}</h2></div>
  <ul class="marks">${[...p.result.marks].sort((a, b) => a.ok - b.ok).map(m => `<li class="${m.ok ? "" : "no"}"><b>${m.ok ? "Got it" : "Fix"}</b>${esc(m.text)}</li>`).join("")}</ul>
  <h3>Why it matters</h3><p>${esc(s.lesson)}</p><h3>Example notes</h3><p>${esc(s.model)}</p>
  <p class="small dim">Notes are checked for key facts and length, not writing quality. Compare yours with the example.</p></section>`;

/* ---------- assets and help ---------- */
function assets() {
  view.innerHTML = `<h1>Assets and services</h1><p class="dim" style="margin-top:10px">Use this to choose the right configuration item and see which team supports it.</p>
  <table><thead><tr>${["Name", "Class", "Support group", "Status", "Depends on or used by"].map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${DATA.cis.map(c => `<tr>${c.map((v, i) => `<td class="${i ? "" : "mono"}" data-l="${["Name", "Class", "Support group", "Status", "Related to"][i]}"><span class="${v === "Degraded" ? "p2" : ""}">${esc(v)}</span></td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function help() {
  view.innerHTML = `<h1>Help articles</h1><p class="dim" style="margin-top:10px">Short notes on the ideas the scenarios test.</p>${KB.map((k, i) => `<details${i ? "" : " open"}><summary>${esc(k[1])}</summary><div>${esc(k[2])}</div></details>`).join("")}`;
}

/* ---------- routing ---------- */
const ROUTES = { home: ["Scenarios", home], incidents: ["Incidents", () => listView("incident")], requests: ["Requests", () => listView("request")], problems: ["Problems", () => listView("problem")], changes: ["Changes", () => listView("change")], assets: ["Assets", assets], help: ["Help", help] };
function render() {
  const h = location.hash.slice(1) || "home", rec = h.startsWith("r-") && h.slice(2);
  const cur = rec ? (find(rec) ? find(rec).type + "s" : "") : ROUTES[h] ? h : "home";
  document.getElementById("nav").innerHTML = Object.entries(ROUTES).map(([k, v]) => `<a href="#${k}"${k === cur ? ' aria-current="page"' : ""}>${v[0]}</a>`).join("");
  formError = "";
  if (rec) recordView(rec); else ROUTES[cur][1]();
}
addEventListener("hashchange", () => { render(); scrollTo(0, 0); view.focus({ preventScroll: true }); });
setInterval(() => { const h = location.hash.slice(1), r = h.startsWith("r-") && find(h.slice(2)); if (r) sla(r, { ...r, ...(r.draft || {}) }); }, 3e4);
render();
}
