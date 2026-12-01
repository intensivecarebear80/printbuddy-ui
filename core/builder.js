//LICENSE
//
//Copyright (C) 2026  sterling motuz <Sterling@dexabyte.ca>
//
//for https://github.com/printer-buddy/printer-buddy
//
//SPDX-License-Identifier: AGPL-3.0-only
//
//Additional term (AGPL-3.0 section 7b, keep author credit): keep this header
//
//Additional term (AGPL-3.0 section 7c, mark changed versions): if you make any changes, you must include a CHANGELOG with all changes and their dates
(() => {
  const { el, icon } = PB;
  const SPLITS = { "1": [1], "1-1": [1, 1], "1-2": [1, 2], "2-1": [2, 1], "1-1-1": [1, 1, 1], "1-1-1-1": [1, 1, 1, 1] };
  const SPLIT_NAMES = { "1": "1 column", "1-1": "½ + ½", "1-2": "⅓ + ⅔", "2-1": "⅔ + ⅓", "1-1-1": "⅓ ×3", "1-1-1-1": "¼ ×4" };
  const TAB_ICONS = {
    dash: icon('<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>'),
    jobs: icon('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>'),
    history: icon('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 3"/>'),
    tuning: icon('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'),
    console: icon('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 9l4 3-4 3M12 15h5"/>'),
    timelapse: icon('<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-4v12l-6-4z"/>'),
    diagnostics: icon('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'),
    configure: icon('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    system: icon('<path d="M4 12h4l3-8 4 16 3-8h2"/>'),
    settings: icon('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    machine: icon('<rect x="6" y="6" width="12" height="12" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),
  };
  const GRID = icon('<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>');
  const rid = () => Math.random().toString(36).slice(2, 9);
  const phone = matchMedia("(max-width: 760px)");
  const P = (tab, t, o) => ({ id: `${tab}-${t}`, t, o: o || {} });

  const H = (tab, t, o) => ({ ...P(tab, t, o), h: true });
  const PAGE_DEFAULT = { v: 4, tabs: [
    { id: "dash", name: "Dashboard", rows: [{ s: "1-1", cols: [
        [P("dash", "status"), P("dash", "spoolman"), H("dash", "mmu"), P("dash", "camera"), P("dash", "tool"),
         P("dash", "macros"), P("dash", "fans"), H("dash", "fsensors"), H("dash", "topcover"), P("dash", "limits")],
        [P("dash", "thermals"), P("dash", "console"), P("dash", "jobs"), H("dash", "queue"), P("dash", "gcodeview"), H("dash", "bedmesh"),
         P("dash", "ai")]] }],
      phone: ["status", "spoolman", "mmu", "camera", "tool", "macros", "fans", "fsensors", "topcover", "limits",
              "thermals", "console", "jobs", "queue", "gcodeview", "bedmesh", "ai"].map(t => `dash-${t}`) },
    { id: "jobs", name: "Jobs", rows: [{ s: "2-1", cols: [[P("jobs", "jobs", { page: true })], [P("jobs", "queue")]] }] },
    { id: "history", name: "History", rows: [{ s: "1", cols: [[P("history", "histats")]] }, { s: "1", cols: [[P("history", "history")]] }] },
    { id: "tuning", name: "Tune", rows: [{ s: "2-1", cols: [[P("tuning", "bedmesh")], [P("tuning", "meshctl"), P("tuning", "endstops"), P("tuning", "fsensors"), P("tuning", "beacon")]] }] },
    { id: "console", name: "Console", rows: [{ s: "2-1", cols: [[P("console", "console", { page: true })]] }] },
    { id: "timelapse", name: "Timelapse", rows: [{ s: "2-1", cols: [[P("timelapse", "timelapse")], [P("timelapse", "tlstatus"), P("timelapse", "tlsettings")]] }] },
    { id: "diagnostics", name: "Diagnostics", rows: [{ s: "1", cols: [[P("diagnostics", "ksensors"), P("diagnostics", "sensors"), P("diagnostics", "explorer")]] }] },
    { id: "configure", name: "Configure", rows: [{ s: "1", cols: [[P("configure", "config")]] }, { s: "1", cols: [[P("configure", "otherfiles")]] }] },
    { id: "system", name: "System", rows: [{ s: "1-1", cols: [[P("system", "sysinfo"), P("system", "sdinfo"), P("system", "diskusage"), P("system", "database")], [P("system", "system"), P("system", "mcus")]] }] },
    { id: "settings", name: "Settings", rows: [{ s: "1", cols: [[P("settings", "setgeneral"), P("settings", "settheme"), P("settings", "setalerts"), P("settings", "setai"), P("settings", "setconsole"), P("settings", "setjobs"), P("settings", "setmacros"), P("settings", "setcamera"), P("settings", "setplate"), P("settings", "settool"), P("settings", "setpresets"), P("settings", "setgcode"), P("settings", "updates"), P("settings", "setcards"), P("settings", "machine"), P("settings", "devices"), P("settings", "setabout")]] }] },
  ] };
  const HOME_DEFAULT = { v: 1, tabs: [
    { id: "home", name: "Home", rows: [{ s: "1", cols: [[P("home", "fleet")]] }, { s: "1", cols: [[P("home", "printers")]] }, { s: "1", cols: [[P("home", "stats")]] }] },
  ] };

  const page = $("#page");
  const head = page.querySelector(".pg-head");
  const top = el("div", "bd-top"), actions = el("div", "bd-actions");
  const editBtn = el("button", "adv bd-ghost", "Edit layout"); editBtn.type = "button";
  const themeBtn = el("button", "bd-theme"); themeBtn.type = "button";
  const THEMES = ["auto", "light", "dark"], dark = matchMedia("(prefers-color-scheme: dark)");
  PB.applyTheme = () => {
    const t = PB.store.get("pb-theme", "auto");
    document.documentElement.dataset.theme = t === "auto" ? (dark.matches ? "dark" : "light") : t;
    themeBtn.innerHTML = t === "auto" ? PB.ic.contrast : t === "light" ? PB.ic.sun : PB.ic.moon;
    themeBtn.title = `Theme: ${t} (click to change)`;
  };
  PB.setTheme = t => { PB.store.set("pb-theme", t); PB.applyTheme(); };
  themeBtn.onclick = () => PB.setTheme(THEMES[(THEMES.indexOf(PB.store.get("pb-theme", "auto")) + 1) % 3]);
  dark.addEventListener("change", PB.applyTheme);
  PB.applyTheme();
  actions.append(themeBtn, editBtn, el("span", "bd-divider"), $("#pgStop"));
  const logo = el("img", "bd-logo"); logo.src = "/static/assets/logo-mascot.png"; logo.alt = ""; logo.width = 38; logo.height = 28;
  top.append(logo, head.querySelector(".pg-back"), $("#pgName"), $("#pgTag"), el("span", "bd-sp"), actions);
  head.replaceWith(top);
  page.querySelector(".pg-tabs").hidden = true;
  for (const id of ["pgStatus", "pgControl", "pgConsole"]) $("#" + id).hidden = true;
  page.classList.add("bd");
  const pageWrap = el("div", "bd-wrap");
  page.append(pageWrap);

  const homeRoot = el("div", "bd bd-homewrap"); homeRoot.id = "home";
  $("#grid").before(homeRoot);
  const homeEdit = el("button", "adv", "Edit layout"); homeEdit.type = "button"; homeEdit.id = "homeEdit";
  $("#manualBtn").before(homeEdit);

  PB.builders = {
    page: makeBuilder({ root: page, wrap: pageWrap, rail: true, reg: PB.defs, url: "/api/ui/layout", base: PAGE_DEFAULT, tabKey: "pb-tab", editBtn }),
    home: makeBuilder({ root: homeRoot, wrap: homeRoot, rail: false, reg: PB.homeDefs, url: "/api/ui/layout?scope=home", base: HOME_DEFAULT, tabKey: "pb-home-tab", editBtn: homeEdit }),
  };

  function makeBuilder(o) {
    const { root, reg } = o;
    const rail = o.rail ? el("nav", "bd-rail") : null, main = el("div", "bd-main");
    if (rail) { rail.setAttribute("aria-label", "Tabs"); o.wrap.append(rail); }
    o.wrap.append(main);

    let migrated = false, layout = null, active = PB.store.get(o.tabKey, o.base.tabs[0].id), saveTimer = null, preview = false;
    const insts = new Map();
    // a link may go to any web page (another printer, a wiki, a shop); only http(s), so a link can't run script or open local files
    const linkOk = u => { try { return ["http:", "https:"].includes(new URL(u, location.href).protocol); } catch { return false; } };
    const LINK_IC = '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>';
    const askLink = (k = {}) => {
      const name = prompt("Name for the link (shown in the side bar):", k.name || ""); if (name === null) return null;
      let url = prompt("Web address it opens (http:// or https://):", k.url || "https://"); if (url === null) return null;
      url = url.trim(); if (url && !/^[a-z][a-z0-9+.-]*:/i.test(url)) url = "https://" + url;
      if (!linkOk(url)) { toast("That isn't a web address (it needs to start with http:// or https://)"); return null; }
      return { name: (name.trim() || new URL(url, location.href).hostname).slice(0, 30), url };
    };
    const clean = l => {
      if (!l || !Array.isArray(l.tabs) || !l.tabs.length) return null;
      l.tabs = l.tabs.filter(t => t && t.id && Array.isArray(t.rows)).map(t => ({
        id: String(t.id), name: String(t.name || "Tab"),
        rows: t.rows.filter(r => r && SPLITS[r.s] && Array.isArray(r.cols)).map(r => ({
          s: r.s, cols: SPLITS[r.s].map((_, i) => (r.cols[i] || []).filter(it => it && typeof it.t === "string")
            .map(it => ({ id: String(it.id || rid()), t: it.t, c: !!it.c, h: !!it.h, o: it.o && typeof it.o === "object" && !Array.isArray(it.o) ? it.o : {} }))),
        })),
        phone: Array.isArray(t.phone) ? t.phone.map(String) : [],
      }));
      if (!l.tabs.length) return null;
      // custom links under the tabs: a name and an http(s) address each, up to 30
      l.links = (Array.isArray(l.links) ? l.links : []).filter(k => k && typeof k.url === "string" && linkOk(k.url)).slice(0, 30)
        .map(k => ({ name: String(k.name || "Link").slice(0, 30), url: k.url.trim() }));
      const OLD = ["toolhead", "zoffset", "extruder"], all = l.tabs.flatMap(t => t.rows.flatMap(r => r.cols.flat()));
      if (all.some(it => OLD.includes(it.t))) {
        const keep = (all.find(it => it.t === "toolhead") || {}).o || {}, gone = new Set();
        let done = false;
        for (const tab of l.tabs) for (const row of tab.rows) row.cols = row.cols.map(col => col.flatMap(it => {
          if (!OLD.includes(it.t)) return [it];
          if (done) { gone.add(it.id); return []; }
          done = true; return [{ ...it, t: "tool", o: keep }];
        }));
        for (const tab of l.tabs) tab.phone = tab.phone.filter(id => !gone.has(id));
        migrated = true;
      }
      for (const tab of l.tabs) if (tab.id === "dash") for (const row of tab.rows) for (const col of row.cols) for (const it of col) if (it.t === "files") { it.t = "jobs"; it.o = {}; migrated = true; }
      if (!l.jobspage) {
        l.jobspage = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "jobs");
        if (tab) for (const row of tab.rows) for (const col of row.cols) for (const it of col) {
          if (it.t === "files") { it.t = "jobs"; it.o = { page: true }; }
        }
      }
      if (!l.setplate) {
        l.setplate = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "settings");
        if (tab && tab.rows.length && !tab.rows.some(r => r.cols.some(c => c.some(it => it.t === "setplate")))) {
          const col = tab.rows[0].cols[0], at = col.findIndex(x => x.t === "setcamera");
          col.splice(at >= 0 ? at + 1 : col.length, 0, { id: rid(), t: "setplate", c: false, h: false, o: {} });
        }
      }
      if (!l.homestats) {
        l.homestats = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "home");
        if (tab && !tab.rows.some(r => r.cols.some(c => c.some(it => it.t === "stats")))) tab.rows.push({ s: "1", cols: [[{ id: rid(), t: "stats", c: false, h: false, o: {} }]] });
      }
      if (!l.machsplit) {
        l.machsplit = 1; migrated = true;
        const i = l.tabs.findIndex(t => t.id === "machine");
        if (i >= 0 && !l.tabs.some(t => ["diagnostics", "configure", "system", "settings"].includes(t.id))) {
          const items = l.tabs[i].rows.flatMap(r => r.cols.flat());
          const take = t => { const k = items.findIndex(x => x.t === t); return k >= 0 ? items.splice(k, 1)[0] : { id: rid(), t, c: false, h: false, o: {} }; };
          const mk = (id, name, rows) => ({ id, name, rows, phone: [] });
          const diag = mk("diagnostics", "Diagnostics", [{ s: "1", cols: [["ksensors", "sensors", "explorer"].map(take)] }]);
          const conf = mk("configure", "Configure", [{ s: "1", cols: [["config"].map(take)] }]);
          const sys = mk("system", "System", [{ s: "1-1", cols: [["machine", "database"].map(take), ["updates"].map(take)] }, { s: "1", cols: [["system"].map(take)] }]);
          const sett = mk("settings", "Settings", [{ s: "1-1", cols: [["devices"].map(take), ["spoolman"].map(take)] }]);
          sys.rows[0].cols[1].push(...items);
          l.tabs.splice(i, 1, diag, conf, sys, sett);
        }
      }
      if (!l.syslayout) {
        l.syslayout = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "system");
        if (tab && !tab.rows.some(r => r.cols.some(c => c.some(x => x.t === "sysinfo")))) {
          const items = tab.rows.flatMap(r => r.cols.flat());
          const take = t => { const k = items.findIndex(x => x.t === t); return k >= 0 ? items.splice(k, 1)[0] : { id: rid(), t, c: false, h: false, o: {} }; };
          const left = ["machine", "updates", "database"].map(take), right = ["system", "mcus"].map(take);
          left.push(...items);
          tab.rows = [{ s: "1-1", cols: [left, right] }];
          tab.phone = [];
        }
      }
      if (!l.sysfluidd) {
        l.sysfluidd = 1; migrated = true;
        const sys = l.tabs.find(t => t.id === "system"), set = l.tabs.find(t => t.id === "settings");
        if (sys && set) {
          const all = sys.rows.flatMap(r => r.cols.flat());
          const mine = t => { const k = all.findIndex(x => x.t === t); return k >= 0 ? all.splice(k, 1)[0] : null; };
          const mv = ["machine", "updates"].map(mine).filter(Boolean);
          if (mv.length && set.rows[0]) {
            for (const row of sys.rows) row.cols = row.cols.map(c => c.filter(x => !mv.includes(x)));
            set.rows[0].cols[0].unshift(...mv);
          }
          const left = sys.rows[0]?.cols[0];
          if (left) {
            const have = new Set(all.map(x => x.t));
            const add = ["sysinfo", "diskusage", "sdinfo"].filter(t => !have.has(t)).map(t => ({ id: rid(), t, c: false, h: false, o: {} }));
            left.unshift(...add);
          }
          sys.phone = []; set.phone = [];
        }
      }
      if (!l.sysorder) {
        l.sysorder = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "system");
        if (tab) {
          const ORDER = ["sysinfo", "sdinfo", "diskusage", "database"];
          for (const row of tab.rows) for (const col of row.cols) if (col.some(x => x.t === "sdinfo") && col.some(x => x.t === "diskusage")) {
            const rank = x => { const i = ORDER.indexOf(x.t); return i < 0 ? 99 : i; };
            const idx = col.map((x, i) => i).filter(i => rank(col[i]) < 99), sorted = idx.map(i => col[i]).sort((a, b) => rank(a) - rank(b));
            idx.forEach((i, k) => { col[i] = sorted[k]; });
          }
        }
      }
      if (!l.setall) {
        l.setall = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "settings");
        if (tab) {
          const want = ["setgeneral", "settheme", "setalerts", "setai", "setconsole", "setjobs", "setmacros", "setcamera", "setplate", "settool", "setpresets", "setgcode", "updates", "setcards", "machine", "devices", "setabout"];
          const all = tab.rows.flatMap(r => r.cols.flat());
          const col = want.map(t => { const k = all.findIndex(x => x.t === t); return k >= 0 ? all.splice(k, 1)[0] : { id: rid(), t, c: false, h: false, o: {} }; });
          col.push(...all);
          tab.rows = [{ s: "1", cols: [col] }]; tab.phone = [];
        }
      }
      if (!l.setfluidd) {
        l.setfluidd = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "settings");
        if (tab && tab.rows.length && !tab.rows.some(r => r.cols.some(c => c.some(it => it.t === "setconsole")))) {
          const col = tab.rows[0].cols[0], at = col.findIndex(x => x.t === "setcards");
          const add = ["setconsole", "setjobs", "setcamera", "setplate", "settool", "setthermals", "setgcode"].map(t => ({ id: rid(), t, c: false, h: false, o: {} }));
          col.splice(at >= 0 ? at : col.length, 0, ...add);
        }
      }
      if (!l.setpage) {
        l.setpage = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "settings");
        if (tab && !tab.rows.some(r => r.cols.some(c => c.some(it => it.t === "setgeneral")))) {
          const items = tab.rows.flatMap(r => r.cols.flat());
          const take = t => { const k = items.findIndex(x => x.t === t); return k >= 0 ? items.splice(k, 1)[0] : { id: rid(), t, c: false, h: false, o: {} }; };
          const col = ["setgeneral", "settheme", "setalerts", "setai", "setcards", "spoolman", "updates", "machine", "devices"].map(take);
          col.push(...items, take("setabout"));
          tab.rows = [{ s: "1", cols: [col] }]; tab.phone = [];
        }
      }
      if (!l.tlpage) {
        l.tlpage = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "timelapse");
        if (tab) {
          if (tab.name === "Timelapses") tab.name = "Timelapse";
          const has = t => tab.rows.some(r => r.cols.some(c => c.some(it => it.t === t)));
          if (has("timelapse") && !has("tlsettings") && tab.rows.length === 1 && tab.rows[0].s === "1") {
            const a = { id: rid(), t: "tlstatus", c: false, h: false, o: {} }, b = { id: rid(), t: "tlsettings", c: false, h: false, o: {} };
            tab.rows[0].s = "2-1"; tab.rows[0].cols.push([a, b]);
            if (tab.phone.length) tab.phone.push(a.id, b.id);
          }
        }
      }
      if (!l.conpage) {
        l.conpage = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "console");
        if (tab) {
          const gone = new Set();
          for (const row of tab.rows) row.cols = row.cols.map(col => col.filter(it => { if (it.t === "macros") { gone.add(it.id); return false; } if (it.t === "console") it.o = { ...it.o, page: true }; return true; }));
          for (const row of tab.rows) if (row.cols.length > 1 && !row.cols.slice(1).some(c => c.length)) { row.s = "1"; row.cols = [row.cols[0]]; }
          tab.phone = tab.phone.filter(id => !gone.has(id));
        }
      }
      if (!l.tunepage) {
        l.tunepage = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "tuning");
        if (tab) {
          if (tab.name === "Tuning") tab.name = "Tune";
          const gone = new Set();
          for (const row of tab.rows) row.cols = row.cols.map(col => col.filter(it => { if (it.t === "actions") { gone.add(it.id); return false; } return true; }));
          tab.phone = tab.phone.filter(id => !gone.has(id));
          if (!tab.rows.some(r => r.cols.some(c => c.some(it => it.t === "meshctl")))) {
            const it = { id: rid(), t: "meshctl", c: false, h: false, o: {} };
            const col = tab.rows.flatMap(r => r.cols).find(c => c.some(x => x.t === "endstops"));
            if (col) { col.splice(Math.max(0, col.findIndex(x => x.t === "endstops")), 0, it); if (tab.phone.length) tab.phone.push(it.id); }
          }
        }
      }
      if (!l.tunebeacon) {
        l.tunebeacon = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "tuning");
        if (tab && !tab.rows.some(r => r.cols.some(c => c.some(it => it.t === "beacon")))) {
          const it = { id: rid(), t: "beacon", c: false, h: false, o: {} };
          const col = tab.rows.flatMap(r => r.cols).find(c => c.some(x => x.t === "endstops"));
          if (col) { col.push(it); if (tab.phone.length) tab.phone.push(it.id); }
        }
      }
      if (!l.histats) {
        l.histats = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "history");
        if (tab && !tab.rows.some(r => r.cols.some(c => c.some(it => it.t === "histats")))) {
          const it = { id: rid(), t: "histats", c: false, h: false, o: {} };
          tab.rows.unshift({ s: "1", cols: [[it]] });
          if (tab.phone.length) tab.phone.unshift(it.id);
        }
      }
      if (!l.jobsnoprev) {
        l.jobsnoprev = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "jobs");
        if (tab) {
          const gone = new Set();
          for (const row of tab.rows) row.cols = row.cols.map(col => col.filter(it => { if (it.t === "gcodeview") { gone.add(it.id); return false; } return true; }));
          tab.rows = tab.rows.filter(r => r.cols.some(c => c.length));
          tab.phone = (tab.phone || []).filter(id => !gone.has(id));
        }
      }
      if (!l.noexcl) {
        l.noexcl = 1; migrated = true;
        const tab = l.tabs.find(t => t.id === "dash");
        if (tab) {
          const gone = new Set();
          for (const row of tab.rows) row.cols = row.cols.map(col => col.filter(it => { if (it.t === "exclude") { gone.add(it.id); return false; } return true; }));
          tab.phone = (tab.phone || []).filter(id => !gone.has(id));
        }
      }
      return l;
    };
    const save = () => {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => api(o.url, { method: "PUT", body: JSON.stringify({ layout }) })
        .catch(e => toast(`Couldn't save the layout: ${e.message}`)), 500);
    };
    const changed = () => { save(); build(); };
    const used = t => layout.tabs.some(tab => tab.rows.some(r => r.cols.some(c => c.some(it => it.t === t))));
    const placed = t => layout.tabs.reduce((n, tab) => n + tab.rows.reduce((m, r) => m + r.cols.reduce((k, c) => k + c.filter(it => it.t === t).length, 0), 0), 0);
    const fresh = () => clean(structuredClone(o.base));
    layout = fresh();
    const items = tab => tab.rows.flatMap(r => r.cols.flat());
    const phoneItems = tab => {   // the tab's phone order; panels added since go at the end in desktop order
      const all = items(tab), seen = new Set(tab.phone);
      return [...tab.phone.map(id => all.find(i => i.id === id)).filter(Boolean), ...all.filter(i => !seen.has(i.id))];
    };
    if (!String(o.url || "").includes("scope=home")) PB.cardOptions = {   // the Settings page edits every card's options from one place
      has: t => used(t),
      get: t => { for (const tab of layout.tabs) for (const it of items(tab)) if (it.t === t) return structuredClone(it.o || {}); return {}; },
      set: (t, v) => { for (const tab of layout.tabs) for (const it of items(tab)) if (it.t === t) it.o = structuredClone(v); const y = scrollY; changed(); requestAnimationFrame(() => scrollTo(0, y)); },
    };
    const removeItem = (tab, item) => {
      for (const r of tab.rows) for (const c of r.cols) { const i = c.indexOf(item); if (i >= 0) c.splice(i, 1); }
      tab.phone = tab.phone.filter(id => id !== item.id);
    };
    const editing = () => root.classList.contains("bd-editing");
    const phoneView = () => phone.matches || (editing() && preview);

    function build() {
      for (const list of insts.values()) list.forEach(PB.unmount);
      insts.clear();
      if (!layout.tabs.some(t => t.id === active)) active = layout.tabs[0].id;
      root.classList.toggle("bd-preview", editing() && preview && !phone.matches);
      if (rail) {
        rail.replaceChildren(...layout.tabs.map(t => {
          const first = items(t)[0];
          const b = el("button", "", `${TAB_ICONS[t.id] || reg[first?.t]?.icon || GRID}<span>${esc(t.name)}</span>`);
          b.type = "button"; b.setAttribute("aria-current", String(t.id === active)); b.title = t.name;
          b.onclick = () => showTab(t.id);
          if (editing()) {
            b.draggable = true;
            b.ondragstart = e => { e.dataTransfer.setData("text/x-pb-tab", t.id); e.dataTransfer.effectAllowed = "move"; };
            b.ondragover = e => { if ([...e.dataTransfer.types].includes("text/x-pb-tab")) { e.preventDefault(); b.classList.add("bd-tabover"); } };
            b.ondragleave = () => b.classList.remove("bd-tabover");
            b.ondrop = e => {
              e.preventDefault(); b.classList.remove("bd-tabover");
              const from = layout.tabs.findIndex(x => x.id === e.dataTransfer.getData("text/x-pb-tab")), to = layout.tabs.indexOf(t);
              if (from < 0 || from === to) return;
              layout.tabs.splice(to, 0, layout.tabs.splice(from, 1)[0]); changed();
            };
          }
          return b;
        }));
        const links = layout.links || [];
        if (links.length || editing()) rail.append(el("div", "bd-railsep"));
        for (const [i, k] of links.entries()) {
          const b = el("button", "bd-link", `${icon(LINK_IC)}<span>${esc(k.name)}</span>`);
          b.type = "button"; b.title = editing() ? `Edit or remove "${k.name}"` : `${k.name} (${k.url}) opens in a new tab`;
          b.onclick = () => {
            if (!editing()) { window.open(k.url, "_blank", "noopener,noreferrer"); return; }
            if (confirm(`Remove the link "${k.name}"?\n\nOK removes it, Cancel lets you edit it.`)) { links.splice(i, 1); changed(); return; }
            const n = askLink(k); if (n) { links[i] = n; changed(); }
          };
          rail.append(b);
        }
        if (editing()) {
          const addLink = el("button", "bd-add bd-addlink", `${icon('<path d="M12 5v14M5 12h14"/>')}<span>Add link</span>`);
          addLink.type = "button"; addLink.title = "Add a link to any web page to the side bar";
          addLink.onclick = () => { const n = askLink(); if (n) { layout.links = [...links, n]; changed(); } };
          rail.append(addLink);
        }
        const fold = el("button", "bd-fold"); fold.type = "button";
        const setFold = compact => {
          rail.classList.toggle("bd-compact", compact);
          fold.innerHTML = `${icon(compact ? '<path d="M9 6l6 6-6 6"/>' : '<path d="M15 6l-6 6 6 6"/>')}<span>Collapse</span>`;
          fold.title = compact ? "Expand the sidebar" : "Collapse the sidebar";
        };
        setFold(PB.store.get("pb-rail-compact", false));
        fold.onclick = () => { const c = !rail.classList.contains("bd-compact"); PB.store.set("pb-rail-compact", c); setFold(c); };
        if (editing()) {
          const add = el("button", "bd-add", `${icon('<path d="M12 5v14M5 12h14"/>')}<span>Add tab</span>`);
          add.onclick = () => {
            const name = prompt("Name for the new tab:", "New tab"); if (!name) return;
            const id = "t" + Date.now().toString(36);
            layout.tabs.push({ id, name: name.slice(0, 30), rows: [{ s: "1", cols: [[]] }], phone: [] }); active = id; changed();
          };
          rail.append(add);
        }
        rail.append(fold);
      }
      main.replaceChildren(...layout.tabs.map(tab => {
        const sec = el("section", "bd-tab"); sec.hidden = tab.id !== active;
        const list = []; insts.set(tab.id, list);
        if (editing()) sec.append(tabBar(tab));
        if (phoneView()) { sec.append(buildPhone(tab, list)); return sec; }
        tab.rows.forEach((row, ri) => sec.append(buildRow(tab, row, ri, list)));
        if (editing()) {
          const add = el("button", "bd-addrow", "+ Add row"); add.type = "button";
          add.onclick = () => { tab.rows.push({ s: "1-1", cols: [[], []] }); changed(); };
          sec.append(add);
        }
        return sec;
      }));
      PB.shown(insts.get(active) || []);
      if (rail) renderPage(); else render();
    }

    function tabBar(tab) {
      const bar = el("div", "bd-tabbar", `<span>Editing <b>${esc(tab.name)}</b>: drag ${PB.ic.grip} to move a panel, ${PB.ic.eye} hides it.</span>
        ${phone.matches ? "" : `<span class="bd-seg"><button type="button" data-v="0" aria-pressed="${!preview}">Desktop</button><button type="button" data-v="1" aria-pressed="${preview}">Phone</button></span>`}
        <span class="bd-sp"></span>
        ${rail ? `<button type="button" data-a="up" title="Move this tab up the side bar (or drag it there)">↑ Tab</button><button type="button" data-a="down" title="Move this tab down the side bar (or drag it there)">↓ Tab</button>
          <button type="button" data-a="rename">Rename tab</button><button type="button" data-a="del">Delete tab</button>` : ""}
        <button type="button" data-a="reset">Reset to base layout</button><button type="button" class="bd-primary" data-a="done">Done</button>`);
      for (const b of bar.querySelectorAll("[data-v]")) b.onclick = () => { preview = b.dataset.v === "1"; build(); };
      if (phoneView()) bar.querySelector("span").innerHTML = `Phone order for <b>${esc(tab.name)}</b>: only used on small screens. Drag ${PB.ic.grip} to reorder.`;
      if (rail) {
        bar.querySelector("[data-a=rename]").onclick = () => { const n = prompt("Tab name:", tab.name); if (n) { tab.name = n.slice(0, 30); changed(); } };
        const i = layout.tabs.indexOf(tab), move = d => { layout.tabs.splice(i + d, 0, layout.tabs.splice(i, 1)[0]); changed(); };
        bar.querySelector("[data-a=up]").disabled = i === 0; bar.querySelector("[data-a=up]").onclick = () => move(-1);
        bar.querySelector("[data-a=down]").disabled = i === layout.tabs.length - 1; bar.querySelector("[data-a=down]").onclick = () => move(1);
        const del = bar.querySelector("[data-a=del]");
        del.disabled = layout.tabs.length < 2;
        del.onclick = () => { if (confirm(`Delete the "${tab.name}" tab and its panels?`)) { layout.tabs = layout.tabs.filter(t => t !== tab); changed(); } };
      }
      bar.querySelector("[data-a=reset]").onclick = () => { if (confirm("Replace this page's layout with the base layout?")) { layout = fresh(); active = layout.tabs[0].id; changed(); } };
      bar.querySelector("[data-a=done]").onclick = () => setEditing(false);
      return bar;
    }

    function buildRow(tab, row, ri, list) {
      const r = el("div", `bd-row bd-row-${tab.id}`);
      r.style.gridTemplateColumns = SPLITS[row.s].map(n => `minmax(0, ${n}fr)`).join(" ");
      if (editing()) {
        const tools = el("div", "bd-rowtools", `<label>Row ${ri + 1} columns <select>${Object.keys(SPLITS).map(k => `<option value="${k}"${k === row.s ? " selected" : ""}>${SPLIT_NAMES[k]}</option>`).join("")}</select></label>
          <button type="button" data-a="up" title="Move row up"${ri ? "" : " disabled"}>↑</button><button type="button" data-a="down" title="Move row down"${ri < tab.rows.length - 1 ? "" : " disabled"}>↓</button>
          <button type="button" data-a="del">Remove row</button>`);
        tools.querySelector("select").onchange = e => {
          const n = SPLITS[e.target.value].length, cols = row.cols;
          while (cols.length > n) cols[n - 1].push(...cols.pop());
          while (cols.length < n) cols.push([]);
          row.s = e.target.value; changed();
        };
        const move = d => { const j = ri + d; if (j < 0 || j >= tab.rows.length) return; [tab.rows[ri], tab.rows[j]] = [tab.rows[j], tab.rows[ri]]; changed(); };
        tools.querySelector("[data-a=up]").onclick = () => move(-1);
        tools.querySelector("[data-a=down]").onclick = () => move(1);
        tools.querySelector("[data-a=del]").onclick = () => {
          if (row.cols.some(c => c.length) && !confirm("Remove this row and its panels?")) return;
          tab.rows.splice(ri, 1); changed();
        };
        r.append(tools);
      }
      row.cols.forEach((col, ci) => r.append(buildCol(tab, row, col, ci, list)));
      return r;
    }

    // a column element knows its list (col._list) and how to save a new order (col._commit)
    function buildCol(tab, row, col, ci, list) {
      const c = el("div", "bd-col");
      c._list = col; c._commit = () => {};
      col.forEach((item, i) => {
        if (item.h && !editing()) return;
        c.append(buildCard(tab, item, list, {
          up: i > 0 && (() => { [col[i - 1], col[i]] = [col[i], col[i - 1]]; }),
          down: i < col.length - 1 && (() => { [col[i + 1], col[i]] = [col[i], col[i + 1]]; }),
          left: !!row.cols[ci - 1] && (() => { col.splice(i, 1); row.cols[ci - 1].push(item); }),
          right: !!row.cols[ci + 1] && (() => { col.splice(i, 1); row.cols[ci + 1].push(item); }),
          del: () => removeItem(tab, item),
        }));
      });
      if (editing()) {
        if (!col.length) c.append(el("div", "bd-empty", "Drop a panel here"));
        const add = el("button", "bd-addpanel", "+ Add panel"); add.type = "button";
        add.onclick = () => library(t => { col.push({ id: rid(), t, o: {} }); changed(); });
        c.append(add);
      }
      return c;
    }

    function buildPhone(tab, list) {
      const r = el("div", "bd-row"), c = el("div", "bd-col"), order = phoneItems(tab);
      const setOrder = ord => { tab.phone = ord.map(i => i.id); };
      c._list = order; c._commit = () => setOrder(order);
      order.forEach((item, i) => {
        if (item.h && !editing()) return;
        c.append(buildCard(tab, item, list, {
          up: i > 0 && (() => { [order[i - 1], order[i]] = [order[i], order[i - 1]]; setOrder(order); }),
          down: i < order.length - 1 && (() => { [order[i + 1], order[i]] = [order[i], order[i + 1]]; setOrder(order); }),
          del: () => removeItem(tab, item),
        }));
      });
      if (editing()) {
        const add = el("button", "bd-addpanel", "+ Add panel"); add.type = "button";
        add.onclick = () => library(t => {
          if (!tab.rows.length) tab.rows.push({ s: "1", cols: [[]] });
          const item = { id: rid(), t, o: {} }, last = tab.rows[tab.rows.length - 1];
          last.cols[last.cols.length - 1].push(item); setOrder([...order, item]); changed();
        });
        c.append(add);
      }
      r.style.gridTemplateColumns = "minmax(0, 1fr)";
      r.append(c);
      return r;
    }

    function buildCard(tab, item, list, ops) {
      const def = reg[item.t] || { title: item.t, icon: "", cls: "" };
      const card = el("section", `pb-card${def.cls ? " " + def.cls : ""}${def.flush ? " flush" : ""}${item.c ? " collapsed" : ""}${item.h ? " pb-hidden" : ""}${tab.id === "settings" ? " pb-plain" : ""}`);
      card._item = item;
      const head = el("header", "", `<span class="pb-handle" title="Drag to move" aria-hidden="true">${PB.ic.grip}</span>${def.icon || ""}<button type="button" class="pb-title">${esc(def.title)}</button>
        <span class="pb-tools"><button type="button" data-a="eye" title="${item.h ? "Show this panel" : "Hide this panel"}" aria-pressed="${!item.h}">${item.h ? PB.ic.eyeOff : PB.ic.eye}</button>
        <button type="button" data-a="set" title="Panel settings">${PB.ic.cog}</button><button type="button" data-a="menu" title="More" aria-haspopup="menu">${PB.ic.more}</button></span>
        ${def.gear && (def.settings?.length || def.edit) ? `<button type="button" class="pb-qset" title="${esc(def.title)} settings">${PB.ic.cog}</button>` : ""}
        <button type="button" class="pb-tog" aria-label="Collapse">${icon('<path d="M6 15l6-6 6 6"/>')}</button>`);
      const body = el("div", "pb-body");
      card.append(head, body);
      // buttons a panel marks data-head go in its title strip; its own host.querySelector(...) still finds them
      const q1 = Element.prototype.querySelector, qa = Element.prototype.querySelectorAll, moved = () => [...qa.call(head, "[data-head]")];
      body.querySelector = sel => q1.call(body, sel) || moved().find(e => e.matches(sel)) || null;
      body.querySelectorAll = sel => [...qa.call(body, sel), ...moved().filter(e => e.matches(sel))];
      const inst = PB.mount(item.t, body, item.o, reg);
      const slot = head.querySelector(".pb-qset") || head.querySelector(".pb-tools");
      for (const b of [...qa.call(body, "[data-head]")]) { b.classList.add("pb-hbtn"); slot.before(b); }
      if (inst) list.push(inst);
      const toggle = () => { item.c = !item.c; card.classList.toggle("collapsed", item.c); save(); if (!item.c && inst) PB.shown([inst]); };
      head.querySelector(".pb-title").onclick = toggle;
      head.querySelector(".pb-tog").onclick = toggle;
      head.querySelector("[data-a=eye]").onclick = () => { item.h = !item.h; changed(); };
      const gear = head.querySelector("[data-a=set]");
      if (def.settings?.length) gear.onclick = () => PB.settings(def, item.o, v => { item.o = v; changed(); });
      else if (def.edit) gear.onclick = () => def.edit(item.o, v => { item.o = v; changed(); });
      else gear.remove();
      const qset = head.querySelector(".pb-qset");
      if (qset) qset.onclick = () => def.edit ? def.edit(item.o, v => { item.o = v; changed(); }) : PB.settings(def, item.o, v => { item.o = v; changed(); });
      head.querySelector("[data-a=menu]").onclick = e => menu(e.currentTarget, [
        ["Move up", ops.up], ["Move down", ops.down], ["Move to the left column", ops.left], ["Move to the right column", ops.right],
        ["Remove panel", ops.del, "danger"],
      ], changed);
      if (editing()) head.querySelector(".pb-handle").addEventListener("pointerdown", e => startDrag(e, card, changed));
      return card;
    }

    function library(pick) {
      lib.innerHTML = `<h3>Add a panel</h3><div class="bd-libgrid">${Object.values(reg).filter(d => !d.internal).map(d => {
        const taken = d.single && used(d.type), n = placed(d.type);
        return `<button type="button" class="${d.cls}" data-t="${esc(d.type)}"${taken ? " disabled" : ""}>${d.icon}<span>${esc(d.title)}</span>
          <small>${taken ? "already placed" : esc(d.desc || "")}</small>${n ? `<i class="bd-libn" title="On your layout ${n} time${n > 1 ? "s" : ""}">${n}</i>` : ""}</button>`;
      }).join("")}</div><div class="bd-libfoot"><button type="button" data-a="close">Cancel</button></div>`;
      for (const b of lib.querySelectorAll("[data-t]")) b.onclick = () => { lib.close(); pick(b.dataset.t); };
      lib.querySelector("[data-a=close]").onclick = () => lib.close();
      lib.showModal();
    }

    function showTab(id) {
      active = id; PB.store.set(o.tabKey, id);
      if (rail) for (const [i, b] of [...rail.querySelectorAll("button:not(.bd-add):not(.bd-fold)")].entries()) b.setAttribute("aria-current", String(layout.tabs[i]?.id === id));
      for (const [i, s] of [...main.children].entries()) s.hidden = layout.tabs[i]?.id !== id;
      PB.shown(insts.get(id) || []);
      if (rail) document.dispatchEvent(new CustomEvent("pb-tabchange", { detail: { id } }));   // per-tab background videos follow
    }
    function setEditing(on) { root.classList.toggle("bd-editing", on); preview = false; build(); }
    o.editBtn.onclick = () => setEditing(!editing());
    phone.addEventListener("change", build);
    main.addEventListener("pb-reveal", e => {
      const sec = e.target.closest(".bd-tab"), i = [...main.children].indexOf(sec);
      if (i >= 0 && layout.tabs[i] && layout.tabs[i].id !== active) showTab(layout.tabs[i].id);
      e.target.closest(".pb-card")?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    if (rail) PB.onRoute(p => { if (p) PB.shown(insts.get(active) || []); });
    if (rail) { PB.pageTabs = () => layout.tabs.map(t => ({ id: t.id, name: t.name })); PB.pageTab = () => active; }
    build();
    api(o.url).then(r => { const l = clean(r.layout); if (l) { layout = l; build(); if (migrated) { migrated = false; save(); } } }).catch(() => {});
    return { build, showTab, setEditing };
  }

  const lib = el("dialog", "bd-lib");
  document.body.append(lib);
  const pop = el("div", "bd-menu"); pop.hidden = true; document.body.append(pop);
  function menu(btn, entries, changed) {
    const live = entries.filter(([, f]) => f);
    pop.innerHTML = live.map(([label, , cls], i) => `<button type="button" data-i="${i}" class="${cls || ""}">${label}</button>`).join("");
    for (const b of pop.querySelectorAll("button")) b.onclick = () => { pop.hidden = true; live[+b.dataset.i][1](); changed(); };
    const r = btn.getBoundingClientRect();
    pop.hidden = false;
    pop.style.top = `${r.bottom + 4}px`; pop.style.left = `${Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.right - pop.offsetWidth))}px`;
    setTimeout(() => document.addEventListener("pointerdown", function close(ev) {
      if (!pop.contains(ev.target)) { pop.hidden = true; document.removeEventListener("pointerdown", close); }
    }), 0);
  }
  let drag = null;
  const marker = el("div", "bd-marker");
  function startDrag(e, card, changed) {
    e.preventDefault();
    drag = { card, item: card._item, from: card.parentElement, changed, target: null, before: null,
             ghost: el("div", "bd-dragghost", esc((PB.defs[card._item.t] || PB.homeDefs[card._item.t])?.title || card._item.t)) };
    document.body.append(drag.ghost);
    card.classList.add("bd-dragging");
    moveDrag(e);
    addEventListener("pointermove", moveDrag);
    addEventListener("pointerup", endDrag, { once: true });
    addEventListener("pointercancel", cancelDrag, { once: true });
  }
  function moveDrag(e) {
    if (!drag) return;
    drag.ghost.style.left = `${e.clientX + 12}px`; drag.ghost.style.top = `${e.clientY + 12}px`;
    if (e.clientY < 70) scrollBy(0, -14); else if (e.clientY > innerHeight - 50) scrollBy(0, 14);
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest(".bd-col");
    if (!under || !under._list || under.closest(".bd") !== drag.from.closest(".bd")) { marker.remove(); drag.target = null; return; }
    const cards = [...under.querySelectorAll(":scope > .pb-card")].filter(c => c !== drag.card);
    const before = cards.find(c => { const r = c.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; }) || null;
    drag.target = under; drag.before = before;
    under.insertBefore(marker, before || under.querySelector(":scope > .bd-empty, :scope > .bd-addpanel"));
  }
  function endDrag() {
    removeEventListener("pointermove", moveDrag);
    removeEventListener("pointercancel", cancelDrag);
    const d = drag; cancelDrag();
    if (!d?.target) return;
    const src = d.from._list, dst = d.target._list;
    src.splice(src.indexOf(d.item), 1);
    const at = d.before ? dst.indexOf(d.before._item) : -1;
    dst.splice(at < 0 ? dst.length : at, 0, d.item);
    d.target._commit(); if (src !== dst) d.from._commit();
    d.changed();
  }
  function cancelDrag() {
    removeEventListener("pointermove", moveDrag);
    if (!drag) return;
    drag.ghost.remove(); marker.remove(); drag.card.classList.remove("bd-dragging"); drag = null;
  }
})();
