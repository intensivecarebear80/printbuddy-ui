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
  const { el } = PB;
  let theme = {}, mine = null;   // mine: your own logo, uploaded in Settings → Theme; it wins over a theme's logo
  let logobg = PB.store.get("pb-logobg", false), shown = () => {};
  let camsee = PB.store.get("pb-camsee", 18);
  const seeThrough = () => document.documentElement.style.setProperty("--pb-camovl", String((100 - camsee) / 100));
  seeThrough();
  // Background video, chosen per device: a YouTube video or playlist, a Vimeo video, a video file link (online or on
  // the network), the file uploaded to the box ("box"), or any other embeddable page; muted and looped behind everything
  // {v: video id, list: playlist id}: a video, a playlist, or a video in a playlist (starts there, then plays on)
  const ytId = u => {
    const t = String(u || "").trim();
    const yt = /^(?:https?:\/\/)?(?:[\w-]+\.)?(?:youtube(?:-nocookie)?\.com|youtu\.be)\//i.test(t);
    const v = (yt && t.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/))([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/i))?.[1]
      || (t.match(/^([A-Za-z0-9_-]{11})$/) || [])[1] || null;
    const list = (yt && t.match(/[?&]list=([A-Za-z0-9_-]{10,64})(?![A-Za-z0-9_-])/))?.[1] || null;
    return v || list ? { v, list } : null;
  };
  let bgvid = PB.store.get("pb-bgvid", ""), bgdim = PB.store.get("pb-bgdim", 40), boxvid = null, boxHook = () => {}, soundHook = () => {};
  const vidSrc = u => {
    const t = String(u || "").trim();
    if (!t) return null;
    if (t === "box") return boxvid ? { kind: "file", key: `box:${boxvid}`, url: `/api/ui/bgvideo?v=${encodeURIComponent(boxvid)}` } : null;
    const y = ytId(t);
    if (y) return { kind: "yt", key: `yt:${y.v || ""}|${y.list || ""}`, ...y };
    let url; try { url = new URL(t); } catch { return null; }
    if (!/^https?:$/.test(url.protocol)) return null;
    const vm = /(^|\.)vimeo\.com$/i.test(url.hostname) && url.pathname.match(/\/(?:video\/)?(\d{6,12})(?:\/([0-9a-f]{6,20}))?(?:\/|$)/i);
    if (vm) return { kind: "vimeo", key: `vm:${vm[1]}`, id: vm[1], h: vm[2] || (/^[0-9a-f]{6,20}$/i.test(url.searchParams.get("h") || "") ? url.searchParams.get("h") : null) };
    if (/\.(mp4|webm|ogv|ogg|mov|m4v|m3u8)$/i.test(url.pathname)) return { kind: "file", key: `f:${url.href}`, url: url.href };
    return { kind: "page", key: `p:${url.href}`, url: url.href };
  };
  // Background per tab and per print state (this device): a "while printing" video wins, then the open tab's own, then the default.
  let bgrules = PB.store.get("pb-bgrules", {}) || {};
  if (typeof bgrules !== "object") bgrules = {};
  // the printer whose page is open; on the home page, any printer (window.printers is index.html's live list)
  const busy = () => {
    const cur = PB.current?.();
    if (cur) return cur.state === "printing";
    const all = window.pbPrinters?.() || [];
    return all.some(p => p.state === "printing");
  };
  const curTab = () => typeof pageId !== "undefined" && pageId != null && PB.pageTab ? PB.pageTab() : null;
  const effective = () => (bgrules.printing && busy() ? bgrules.printing : null) || (bgrules.tabs || {})[curTab()] || bgvid;
  const vidLayer = () => {
    const src = vidSrc(effective()); let v = document.querySelector(".pb-bgvid");
    document.documentElement.classList.toggle("pb-hasvid", !!src);
    if (!src) { v?.remove(); return; }
    if (!v) { v = el("div", "pb-bgvid"); v.setAttribute("aria-hidden", "true"); document.body.prepend(v); }
    if (v.dataset.id !== src.key) {
      v.dataset.id = src.key;
      const frame = (url, extra = "") => `<iframe src="${esc(url)}" title="Background video" tabindex="-1" allow="autoplay; encrypted-media" ${extra}></iframe>`;
      if (src.kind === "yt") {
        // a playlist loops with list=; a single video only loops when it's also its own playlist
        const q = src.list ? `${src.v || "videoseries"}?list=${src.list}&` : `${src.v}?playlist=${src.v}&`;
        v.innerHTML = frame(`https://www.youtube-nocookie.com/embed/${q}autoplay=1&mute=1&loop=1&controls=0&disablekb=1&fs=0&playsinline=1&rel=0&iv_load_policy=3`, 'referrerpolicy="strict-origin-when-cross-origin"');
      } else if (src.kind === "vimeo") {
        // background=1: Vimeo's own muted, looping, control-free mode
        v.innerHTML = frame(`https://player.vimeo.com/video/${src.id}?${src.h ? `h=${src.h}&` : ""}background=1&autoplay=1&muted=1&loop=1&dnt=1`);
      } else if (src.kind === "file") {
        v.innerHTML = `<video autoplay muted loop playsinline preload="auto" disablepictureinpicture></video>`;
        const vid = v.querySelector("video"); vid.muted = true; vid.src = src.url; vid.play?.().catch(() => {});
      } else {
        // any other page: sandboxed so it can't take over Printer Buddy (no top navigation, popups or forms)
        v.innerHTML = frame(src.url, 'sandbox="allow-scripts allow-same-origin allow-presentation" referrerpolicy="no-referrer"');
      }
    }
    v.style.setProperty("--pb-bgdim", String(bgdim / 100));
  };
  vidLayer();
  document.addEventListener("pb-tabchange", vidLayer);
  PB.onRoute?.(() => vidLayer());
  let lastBusy = null;
  setInterval(() => { const b = busy(); if (b !== lastBusy) { lastBusy = b; if (bgrules.printing) vidLayer(); } }, 3000);
  // A sound when a print finishes: uploaded once to the box, played on each device that has it switched on.
  let sound = null, soundOn = PB.store.get("pb-sound-on", true);
  const playSound = () => { if (!sound) return null; const a = new Audio(`/api/ui/sound?v=${encodeURIComponent(sound)}`); return a.play(); };
  document.addEventListener("pb-printevent", e => { if (e.detail?.event === "finished" && soundOn) playSound()?.catch(() => {}); });
  const style = el("style"); document.head.append(style);
  const sheet = el("link"); sheet.rel = "stylesheet";
  const imp = decls => decls.split(";").filter(d => d.trim()).map(d => `${d.trim()} !important`).join("; ");
  function use() {
    const root = document.documentElement, url = n => `/api/ui/theme/${encodeURIComponent(n)}?v=${Date.now()}`;
    if (theme.color) root.style.setProperty("--orange", theme.color); else root.style.removeProperty("--orange");
    document.body.classList.toggle("pb-hasbg", !!theme.background);
    if (theme.background) root.style.setProperty("--pb-bgimg", `url("${url(theme.background)}")`); else root.style.removeProperty("--pb-bgimg");
    if (theme.sidebar) root.style.setProperty("--pb-railimg", `url("${url(theme.sidebar)}")`); else root.style.removeProperty("--pb-railimg");
    document.body.classList.toggle("pb-hasrail", !!theme.sidebar);
    const css = theme.css || {}, colors = theme.colors || {}, fonts = theme.fonts || {};
    document.body.classList.toggle("pb-thmpage", !!css.page);
    const face = f => f?.file ? `@font-face { font-family: "${f.family}"; src: url("${url(f.file)}"); }` : "";
    style.textContent = [
      css.page && `html body.pb-thmpage { ${imp(css.page)} }`,
      css.panel && `:is(#page, #home).bd :is(.pb-card, .bd-rail), .panel, .card { ${imp(css.panel)} }`,
      css.head && `:is(#page, #home).bd .pb-card > header, .bd-top { ${imp(css.head)} }`,
      css.over && `body::before { content: ""; position: fixed; pointer-events: none; z-index: -1; ${imp(css.over)} }`,
      ...["dark", "light"].filter(m => colors[m]).map(m => `html[data-theme="${m}"], html[data-theme="${m}"] :is(#page, #home).bd { ${Object.entries(colors[m]).map(([k, v]) => `--${k}: ${v} !important`).join("; ")} }`),
      face(fonts.text), face(fonts.mono),
      fonts.text && `body, :is(#page, #home).bd { font-family: "${fonts.text.family}", Lato, system-ui, -apple-system, "Segoe UI", sans-serif !important; }`,
      fonts.mono && `:is(#page, #home).bd { --bd-mono: "${fonts.mono.family}", ui-monospace, Consolas, monospace !important; }`,
    ].filter(Boolean).join("\n");
    const logoSrc = mine ? `/api/ui/logo?v=${encodeURIComponent(mine)}` : theme.logo ? url(theme.logo) : "";
    if (theme.stylesheet) { sheet.href = url(theme.stylesheet); document.head.append(sheet); } else sheet.remove();
    for (const h of document.querySelectorAll(".top h1, #pgName")) {
      let img = h.previousElementSibling?.classList.contains("pb-logo") ? h.previousElementSibling : null;
      if (!logoSrc) { img?.remove(); continue; }
      if (!img) { img = el("img", "pb-logo"); img.alt = ""; h.before(img); }
      img.src = logoSrc;
    }
    let bgl = document.querySelector(".pb-bglogo");
    if (logobg && logoSrc) {
      if (!bgl) { bgl = el("div", "pb-bglogo"); document.body.append(bgl); }
      bgl.style.backgroundImage = `url("${logoSrc}")`;
    } else bgl?.remove();
  }
  api("/api/ui/theme").then(r => { theme = r.theme || {}; mine = r.logo || null; boxvid = r.bgvideo || null; sound = r.sound || null; use(); shown(); vidLayer(); boxHook(); soundHook(); }).catch(() => {});

  const look = document.querySelector('.pb-settings [data-body="look"]'); if (!look) return;
  const box = el("div", "pb-thm", `<h4>Themes</h4>
    <p class="pb-muted">Pick a look for Printer Buddy on every device. To add your own, open a pull request on
      <a href="https://github.com/printer-buddy/printer-buddy-themes" target="_blank" rel="noopener">printer-buddy-themes</a>.</p>
    <div class="pb-thmlist"></div>
    <div class="pb-thmrow"><span class="pb-muted pb-thmnow"></span><span class="bd-sp"></span><button type="button" data-t="reset">Back to Printer Buddy's own look</button></div>
    <div class="pb-thmrow pb-thmimp"><span>Or use the theme from a printer's</span>
      <select data-t="src"><option value="fluidd">Fluidd</option><option value="mainsail">Mainsail</option></select><span>on</span>
      <select data-t="pr"><option value="">Loading printers…</option></select>
      <label class="bd-check"><input type="checkbox" data-t="logo"> Include its logo</label><button type="button" data-t="imp">Import</button></div>
    <p class="pb-muted pb-thmrep" hidden></p>
    <div class="pb-thmrow pb-thmlogo"><span>Your own logo</span><span class="pb-muted" data-t="logo-now"></span><span class="bd-sp"></span>
      <button type="button" data-t="logo-up">Choose a picture…</button><button type="button" data-t="logo-rm">Remove</button>
      <input type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" hidden></div>
    <label class="bd-check pb-thmlogobg"><input type="checkbox"${logobg ? " checked" : ""}> Show the logo faintly behind the dashboard</label>
    <label class="pb-thmcam">Camera overlay see-through <input type="range" min="0" max="100" step="1" value="${camsee}"> <span>${camsee}%</span></label>
    <div class="pb-thmrow pb-thmvid"><span>Background video</span><input type="url" placeholder="YouTube, Vimeo or video file link" value="${esc(bgvid === "box" ? "" : bgvid)}" aria-label="Link to a video for the background">
      <button type="button" data-t="vid-set">Use</button><button type="button" data-t="vid-off">Off</button></div>
    <div class="pb-thmrow pb-thmvidup"><span>Or a video file</span><span class="pb-muted" data-t="vid-box"></span><span class="bd-sp"></span>
      <button type="button" data-t="vid-up">Upload from this device…</button><button type="button" data-t="vid-usebox">Use it</button><button type="button" data-t="vid-del">Delete</button>
      <input type="file" accept="video/mp4,video/webm,video/ogg,video/quicktime,video/x-m4v,.mp4,.webm,.ogv,.mov,.m4v" hidden></div>
    <div class="pb-thmrow pb-thmvidp"><span>While printing</span><input type="url" placeholder="Link, or box for the uploaded video" value="${esc(bgrules.printing || "")}" aria-label="Background video while printing"><button type="button" data-t="vp-use">Use</button><button type="button" data-t="vp-off">Off</button></div>
    <div class="pb-thmrow pb-thmvidt"><span>For a tab</span><select data-t="vt-tab"></select><input type="url" placeholder="Link, or box for the uploaded video" aria-label="Background video for this tab"><button type="button" data-t="vt-use">Use</button><button type="button" data-t="vt-off">Off</button></div>
    <p class="pb-muted pb-thmvidtl"></p>
    <div class="pb-thmrow pb-thmsound"><span>Sound when a print finishes</span><span class="pb-muted" data-t="snd-now"></span><span class="bd-sp"></span>
      <label class="bd-check"><input type="checkbox" data-t="snd-on"${soundOn ? " checked" : ""}> on this device</label>
      <button type="button" data-t="snd-up">Upload a sound…</button><button type="button" data-t="snd-play">Play</button><button type="button" data-t="snd-del">Delete</button>
      <input type="file" accept="audio/*" hidden></div>
    <label class="pb-thmcam pb-thmdim">Video dimming <input type="range" min="0" max="90" step="1" value="${bgdim}"> <span>${bgdim}%</span></label>
    <p class="pb-muted">The video plays muted and looped behind the dashboard; each device picks its own. A link can be a YouTube video or playlist (played through YouTube's privacy-enhanced player), a Vimeo video, a video file (MP4, WebM, MOV…) online or on your network, or another site's embed link. An uploaded file is kept on the box, up to 500 MB, so any device can use it. Some sites don't let their videos play inside other pages, and another site's embed may play with sound.</p>`);
  look.append(box);
  box.querySelector(".pb-thmlogobg input").onchange = e => { logobg = e.target.checked; PB.store.set("pb-logobg", logobg); use(); };
  box.querySelector(".pb-thmcam input").oninput = e => {
    camsee = +e.target.value; PB.store.set("pb-camsee", camsee); seeThrough();
    box.querySelector(".pb-thmcam span").textContent = `${camsee}%`;
  };
  const q = s => box.querySelector(s), list = q(".pb-thmlist");
  const now = () => {
    q(".pb-thmnow").textContent = theme.source === "list" || theme.name ? `Using ${theme.name}.`
      : theme.source ? `Using the ${theme.source === "fluidd" ? "Fluidd" : "Mainsail"} theme copied before.` : "Using Printer Buddy's own look.";
    q("[data-t=reset]").hidden = !theme.source;
    for (const c of list.querySelectorAll(".pb-thmcard")) c.classList.toggle("on", theme.source === "list" && c.dataset.id === theme.id);
  };
  const load = async () => {
    list.innerHTML = `<p class="pb-muted">Loading the themes…</p>`;
    let items;
    try { items = (await api("/api/ui/themes")).themes || []; }
    catch (e) {
      list.innerHTML = `<p class="pb-muted">${esc(e.message)} <button type="button" data-t="retry">Try again</button></p>`;
      list.querySelector("[data-t=retry]").onclick = load;
      return;
    }
    list.innerHTML = items.length ? items.map(t => `<button type="button" class="pb-thmcard" data-id="${esc(t.id)}">
        ${t.preview ? `<img alt="" src="${esc(t.preview)}">` : `<span class="pb-thmsws">${t.swatch.map(c => `<i style="background:${esc(c)}"></i>`).join("")}</span>`}
        <b>${esc(t.name)}</b><span class="pb-muted">${esc(t.author)}</span></button>`).join("") : `<p class="pb-muted">No themes in the list yet.</p>`;
    now();
  };
  new IntersectionObserver((seen, obs) => { if (seen.some(s => s.isIntersecting)) { obs.disconnect(); load(); } }).observe(box);
  shown = now; now();
  list.onclick = async e => {
    const card = e.target.closest(".pb-thmcard"); if (!card) return;
    card.disabled = true;
    try { theme = (await api("/api/ui/theme/pick", { method: "POST", body: JSON.stringify({ id: card.dataset.id }) })).theme; }
    catch (err) { card.disabled = false; return toast(err.message); }
    card.disabled = false;
    if (theme.mode) PB.setTheme(theme.mode);
    use(); now(); toast(`Using ${theme.name}`);
  };
  // Fluidd / Mainsail import: the box reads that printer's theme folder and translates it (app/core/fluidd_theme.py)
  const prSel = q("[data-t=pr]"), rep = q(".pb-thmrep");
  const printers = async () => {
    try {
      const ps = ((await api("/api/printers")).printers || []).filter(p => (p.kind || "moonraker") === "moonraker");
      prSel.innerHTML = ps.length ? ps.map(p => `<option value="${esc(String(p.id))}">${esc(p.name || `Printer ${p.id}`)}</option>`).join("")
        : `<option value="">No Klipper printers</option>`;
    } catch (e) { prSel.innerHTML = `<option value="">Couldn't list printers</option>`; }
    q("[data-t=imp]").disabled = !prSel.value;
  };
  printers();
  const WHAT = { page: "page background", pseudo: "background overlay", animations: "animation", panel: "panel and bar style",
    button: "button style", title: "title style", fonts: "font", root: "colour variable set" };
  q("[data-t=imp]").onclick = async () => {
    const src = q("[data-t=src]").value, label = src === "fluidd" ? "Fluidd" : "Mainsail", name = prSel.selectedOptions[0]?.textContent;
    if (!prSel.value || !confirm(`Use ${name}'s ${label} theme on every device? It replaces the current theme.`)) return;
    const b = q("[data-t=imp]"); b.disabled = true; rep.hidden = true;
    let r;
    try { r = await api(`/api/printers/${encodeURIComponent(prSel.value)}/theme/import`, { method: "POST", body: JSON.stringify({ source: src, logo: q("[data-t=logo]").checked }) }); }
    catch (e) { b.disabled = false; return toast(e.message); }
    b.disabled = false;
    theme = r.theme || {};
    if (theme.mode) PB.setTheme(theme.mode);
    use(); now();
    const k = r.report?.kept || {}, n = Object.entries(k).map(([w, c]) => `${c} ${WHAT[w] || w}${c === 1 ? "" : "s"}`);
    rep.textContent = `Imported ${n.length ? n.join(", ") : "the colour and pictures"}${r.report?.files ? `, ${r.report.files} file${r.report.files === 1 ? "" : "s"}` : ""}.`
      + (r.report?.dropped ? ` ${r.report.dropped} ${label} rule${r.report.dropped === 1 ? "" : "s"} had nothing to apply to here and were left out.` : "");
    rep.hidden = false;
    toast(`Using ${theme.name}`);
  };
  // Your own logo: uploaded from this device, kept on the box apart from the theme, shown on every device
  const logoFile = q(".pb-thmlogo input[type=file]");
  const logoNow = () => {
    q("[data-t=logo-now]").textContent = mine ? "in use, shown instead of any theme logo" : "none, the theme's logo shows if it has one";
    q("[data-t=logo-rm]").hidden = !mine;
  };
  logoNow();
  q("[data-t=logo-up]").onclick = () => logoFile.click();
  logoFile.onchange = async () => {
    const f = logoFile.files[0]; logoFile.value = "";
    if (!f) return;
    if (f.size > 5_000_000) return toast("The logo can be up to 5 MB");
    try {
      const r = await fetch("/api/ui/logo", { method: "PUT", headers: { "Content-Type": f.type }, body: f });
      const d = await r.json().catch(() => null);
      if (!r.ok) throw new Error(d?.error || `HTTP ${r.status}`);
      mine = d.logo;
    } catch (e) { return toast(e.message); }
    use(); logoNow(); toast("Logo updated");
  };
  q("[data-t=logo-rm]").onclick = async () => {
    if (!confirm("Remove your logo from every device?")) return;
    try { await api("/api/ui/logo", { method: "DELETE" }); } catch (e) { return toast(e.message); }
    mine = null; use(); logoNow(); toast("Logo removed");
  };
  const vin = q(".pb-thmvid input"), vfile = q(".pb-thmvidup input[type=file]");
  const setVid = (val, msg) => { bgvid = val; PB.store.set("pb-bgvid", bgvid); vidLayer(); boxNow(); if (msg) toast(msg); };
  const boxNow = () => {
    q("[data-t=vid-box]").textContent = boxvid ? (bgvid === "box" ? "uploaded video in use" : "a video is uploaded") : "none uploaded";
    q("[data-t=vid-usebox]").hidden = !boxvid || bgvid === "box"; q("[data-t=vid-del]").hidden = !boxvid;
  };
  boxHook = boxNow; boxNow();
  q("[data-t=vid-set]").onclick = () => {
    const t = vin.value.trim();
    if (t === "box" || !vidSrc(t)) return toast("That doesn't look like a video link");
    setVid(t, "Background video on");
  };
  q("[data-t=vid-off]").onclick = () => { vin.value = ""; setVid("", "Background video off"); };
  q("[data-t=vid-up]").onclick = () => vfile.click();
  vfile.onchange = () => {
    const f = vfile.files[0]; vfile.value = "";
    if (!f) return;
    if (f.size > 500_000_000) return toast("The video can be up to 500 MB");
    const up = q("[data-t=vid-up]"), label = q("[data-t=vid-box]");
    up.disabled = true;
    // XHR rather than fetch, for the upload progress
    const x = new XMLHttpRequest();
    x.open("PUT", "/api/ui/bgvideo");
    x.setRequestHeader("Content-Type", f.type || "video/mp4");
    x.upload.onprogress = e => { if (e.lengthComputable) label.textContent = `uploading… ${Math.round(e.loaded / e.total * 100)}%`; };
    x.onloadend = () => {
      up.disabled = false;
      let d = null; try { d = JSON.parse(x.responseText); } catch {}
      if (x.status !== 200 || !d?.video) { boxNow(); return toast(d?.error || `Upload failed (HTTP ${x.status || "error"})`); }
      boxvid = d.video; vin.value = ""; setVid("box", "Background video uploaded and on");
    };
    x.send(f);
  };
  q("[data-t=vid-usebox]").onclick = () => { vin.value = ""; setVid("box", "Background video on"); };
  q("[data-t=vid-del]").onclick = async () => {
    if (!confirm("Delete the uploaded background video from the box? Devices using it go back to no video.")) return;
    try { await api("/api/ui/bgvideo", { method: "DELETE" }); } catch (e) { return toast(e.message); }
    boxvid = null; setVid(bgvid === "box" ? "" : bgvid, "Uploaded video deleted");
  };
  q(".pb-thmdim input").oninput = e => {
    bgdim = +e.target.value; PB.store.set("pb-bgdim", bgdim); q(".pb-thmdim span").textContent = `${bgdim}%`; vidLayer();
  };
  // per print state and per tab (this device); the same kinds of link as above, or "box" for the uploaded video
  const okLink = v => !v || v === "box" || !!vidSrc(v);
  const saveRules = msg => { PB.store.set("pb-bgrules", bgrules); vidLayer(); tabList(); if (msg) toast(msg); };
  const vp = q(".pb-thmvidp input");
  q("[data-t=vp-use]").onclick = () => { const v = vp.value.trim(); if (!okLink(v)) return toast("That link isn't a video Printer Buddy can play"); bgrules.printing = v || undefined; saveRules(v ? "Background while printing set" : null); };
  q("[data-t=vp-off]").onclick = () => { vp.value = ""; delete bgrules.printing; saveRules("Background while printing off"); };
  const tsel = q("[data-t=vt-tab]"), tin = q(".pb-thmvidt input");
  const tabList = () => {
    const tabs = PB.pageTabs ? PB.pageTabs() : [], cur = tsel.value;
    tsel.innerHTML = tabs.map(t => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join("") || `<option value="">Open a printer first</option>`;
    if (tabs.some(t => t.id === cur)) tsel.value = cur;
    tin.value = (bgrules.tabs || {})[tsel.value] || "";
    const set = Object.entries(bgrules.tabs || {}).map(([id, v]) => `${esc((tabs.find(t => t.id === id) || {}).name || id)}: ${esc(v.length > 40 ? v.slice(0, 40) + "…" : v)}`);
    q(".pb-thmvidtl").textContent = set.length ? `Tab videos: ${set.join(" · ")}` : "";
  };
  tsel.onchange = tabList; tabList();
  q("[data-t=vt-use]").onclick = () => {
    const v = tin.value.trim(); if (!tsel.value) return; if (!v) return q("[data-t=vt-off]").click();
    if (!okLink(v)) return toast("That link isn't a video Printer Buddy can play");
    bgrules.tabs = { ...(bgrules.tabs || {}), [tsel.value]: v }; saveRules("Tab background set");
  };
  q("[data-t=vt-off]").onclick = () => { const t = { ...(bgrules.tabs || {}) }; delete t[tsel.value]; bgrules.tabs = t; tin.value = ""; saveRules("Tab background off"); };
  // the finish sound
  const sfile = q(".pb-thmsound input[type=file]");
  soundHook = () => { q("[data-t=snd-now]").textContent = sound ? "a sound is uploaded" : "none uploaded"; q("[data-t=snd-play]").hidden = q("[data-t=snd-del]").hidden = !sound; };
  soundHook();
  q("[data-t=snd-on]").onchange = e => { soundOn = e.target.checked; PB.store.set("pb-sound-on", soundOn); };
  q("[data-t=snd-up]").onclick = () => sfile.click();
  sfile.onchange = async () => {
    const f = sfile.files[0]; sfile.value = ""; if (!f) return;
    if (f.size > 5_000_000) return toast("The sound can be up to 5 MB");
    try {
      const r = await fetch("/api/ui/sound", { method: "PUT", headers: { "content-type": f.type || "audio/mpeg" }, body: f });
      const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || `HTTP ${r.status}`);
      sound = d.sound; soundHook(); toast("Sound uploaded"); playSound()?.catch(() => {});
    } catch (e) { toast(`Couldn't upload the sound: ${e.message}`); }
  };
  q("[data-t=snd-play]").onclick = () => playSound()?.catch(e => toast(`Couldn't play it: ${e.message}`));
  q("[data-t=snd-del]").onclick = async () => { try { await api("/api/ui/sound", { method: "DELETE" }); sound = null; soundHook(); toast("Sound deleted"); } catch (e) { toast(e.message); } };

  q("[data-t=reset]").onclick = async () => {
    if (!confirm("Go back to Printer Buddy's own look on every device?")) return;
    try { theme = (await api("/api/ui/theme", { method: "DELETE" })).theme || {}; } catch (e) { return toast(e.message); }
    use(); now(); toast("Back to Printer Buddy's own look");
  };
})();
