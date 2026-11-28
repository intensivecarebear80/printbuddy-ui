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
  // Background video: a YouTube video playing muted and looped behind everything, saved on this device only
  // {v: video id, list: playlist id}: a video, a playlist, or a video in a playlist (starts there, then plays on)
  const ytId = u => {
    const t = String(u || "").trim();
    const yt = /^(?:https?:\/\/)?(?:[\w-]+\.)?(?:youtube(?:-nocookie)?\.com|youtu\.be)\//i.test(t);
    const v = (yt && t.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/))([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/i))?.[1]
      || (t.match(/^([A-Za-z0-9_-]{11})$/) || [])[1] || null;
    const list = (yt && t.match(/[?&]list=([A-Za-z0-9_-]{10,64})(?![A-Za-z0-9_-])/))?.[1] || null;
    return v || list ? { v, list } : null;
  };
  let bgvid = PB.store.get("pb-bgvid", ""), bgdim = PB.store.get("pb-bgdim", 40);
  const vidLayer = () => {
    const yt = ytId(bgvid), id = yt && `${yt.v || ""}|${yt.list || ""}`; let v = document.querySelector(".pb-bgvid");
    document.documentElement.classList.toggle("pb-hasvid", !!id);
    if (!id) { v?.remove(); return; }
    if (!v) { v = el("div", "pb-bgvid"); v.setAttribute("aria-hidden", "true"); document.body.prepend(v); }
    if (v.dataset.id !== id) {
      v.dataset.id = id;
      // a playlist loops with list=; a single video only loops when it's also its own playlist
      const src = yt.list ? `${yt.v || "videoseries"}?list=${yt.list}&` : `${yt.v}?playlist=${yt.v}&`;
      v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${src}autoplay=1&mute=1&loop=1&controls=0&disablekb=1&fs=0&playsinline=1&rel=0&iv_load_policy=3" title="Background video" tabindex="-1" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    }
    v.style.setProperty("--pb-bgdim", String(bgdim / 100));
  };
  vidLayer();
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
  api("/api/ui/theme").then(r => { theme = r.theme || {}; mine = r.logo || null; use(); shown(); }).catch(() => {});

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
    <div class="pb-thmrow pb-thmvid"><span>Background video</span><input type="url" placeholder="Paste a YouTube video or playlist link" value="${esc(bgvid)}" aria-label="YouTube video or playlist link for the background">
      <button type="button" data-t="vid-set">Use</button><button type="button" data-t="vid-off">Off</button></div>
    <label class="pb-thmcam pb-thmdim">Video dimming <input type="range" min="0" max="90" step="1" value="${bgdim}"> <span>${bgdim}%</span></label>
    <p class="pb-muted">A video or a whole playlist plays muted and looped behind the dashboard, on this device only, through YouTube's privacy-enhanced player. Some videos don't allow playing on other sites.</p>`);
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
  const vin = q(".pb-thmvid input");
  q("[data-t=vid-set]").onclick = () => {
    if (!ytId(vin.value)) return toast("That doesn't look like a YouTube video or playlist link");
    bgvid = vin.value.trim(); PB.store.set("pb-bgvid", bgvid); vidLayer(); toast("Background video on");
  };
  q("[data-t=vid-off]").onclick = () => { bgvid = ""; vin.value = ""; PB.store.set("pb-bgvid", ""); vidLayer(); toast("Background video off"); };
  q(".pb-thmdim input").oninput = e => {
    bgdim = +e.target.value; PB.store.set("pb-bgdim", bgdim); q(".pb-thmdim span").textContent = `${bgdim}%`; vidLayer();
  };
  q("[data-t=reset]").onclick = async () => {
    if (!confirm("Go back to Printer Buddy's own look on every device?")) return;
    try { theme = (await api("/api/ui/theme", { method: "DELETE" })).theme || {}; } catch (e) { return toast(e.message); }
    use(); now(); toast("Back to Printer Buddy's own look");
  };
})();
