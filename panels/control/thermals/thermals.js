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
// filament types an alert can be limited to (plus what the printer has loaded); a rule for "PETG" also covers "PETG HF"
const FILAMENTS = ["PLA", "PETG", "ABS", "ASA", "TPU", "PA", "PA-CF", "PC", "PET", "PLA-CF", "PETG-CF", "PVA", "HIPS", "PP"];
PB.panel("thermals", {
  title: "Thermals", desc: "Temperatures table, presets and history chart",
  icon: PB.icon('<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/>'),
  gear: true,
  settings: [
    { k: "table", label: "Show the table", type: "check", def: true },
    { k: "presets", label: "Show presets (PLA / PETG / ABS / your own)", type: "check", def: true },
    { k: "chart", label: "Show the chart", type: "check", def: true },
    { k: "span", label: "Chart length", type: "select", def: 20, options: [[10, "10 minutes"], [20, "20 minutes"], [60, "1 hour"]] },
    { k: "height", label: "Chart height", type: "select", def: "auto", options: [["auto", "Like Fluidd (260, or 180 on phones)"], [120, "Small"], [180, "Medium"], [260, "Tall"], [360, "Taller"]] },
  ],
  create(host, cfg) {
    host.innerHTML = `<div class="pb-thx"><div class="pb-thx-btns"><button type="button" data-a="preheat" hidden>Preheat chamber</button>
        <button type="button" data-a="alerts" title="Get a notification when a temperature goes over or under a limit">Alerts…</button></div>
        <div class="pb-preheat" hidden><div class="pb-preheat-txt"></div><div class="pb-preheat-bar"><i></i></div><button type="button" data-a="phstop">Stop waiting</button></div></div>
      <table class="pb-temps"><thead><tr><th>Name</th><th class="r">Power</th><th class="r">Actual</th><th class="r">Target</th></tr></thead><tbody></tbody></table>
      <div class="pb-pres adv"></div>
      <div class="pb-chart"></div>`;
    const body = host.querySelector("tbody"), chartEl = host.querySelector(".pb-chart");
    host.querySelector(".pb-temps").hidden = !cfg.table;
    if (!cfg.presets) host.querySelector(".pb-pres").remove();
    chartEl.style.height = `${cfg.height === "auto" ? (matchMedia("(max-width: 760px)").matches ? 180 : 260) : +cfg.height}px`;
    if (!cfg.chart) chartEl.remove();
    const COLORS = { extruder: "#FF8A1F", heater_bed: "#8B5CF6" }, EXTRA = ["#4FD1C5", "#F6E05E", "#FC8181", "#90CDF4", "#68D391", "#C4A7FF"];
    const SPAN = cfg.span * 60 * 1000;
    let chart = null, series = {}, lastPush = 0, key = "", order = [], frozen = false;
    const hidden = new Set(PB.store.get("pb-thermals-hidden", []));
    const ohms = v => { const u = ["Ω", "kΩ", "MΩ", "GΩ"]; let i = 0; while (Math.abs(v) >= 1000 && i < u.length - 1) { v /= 1000; i++; } return `${v.toFixed(1)} ${u[i]}`; };
    const nameOf = s =>s.id === "extruder" ? (order.some(id => /^extruder\d+$/.test(id)) ? "Nozzle 0" : "Extruder") : s.id === "heater_bed" ? "Heater Bed" : s.name;
    const ICONS = { flame: '<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-4 3-5 0 2 1 3 2 3 0-4-1-5 0-9z"/>',
                    bed: '<rect x="3" y="15" width="18" height="4" rx="1"/><path d="M7 4c1 1-1 2 0 4M12 4c1 1-1 2 0 4M17 4c1 1-1 2 0 4"/>',
                    fan: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7 2 0 2 3 0 5M14 12c4 0 7 1 7 4 0 2-3 2-5 0M12 14c0 4-1 7-4 7-2 0-2-3 0-5M10 12c-4 0-7-1-7-4 0-2 3-2 5 0"/>',
                    therm: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>' };
    const iconOf = id => ICONS[id === "heater_bed" ? "bed" : /^extruder\d*$/.test(id) || id.startsWith("heater_generic") ? "flame" : id.startsWith("temperature_fan") ? "fan" : "therm"];
    const colorOf = id => COLORS[id] || EXTRA[Math.max(0, order.indexOf(id) - (order.includes("extruder") ? 1 : 0) - (order.includes("heater_bed") ? 1 : 0)) % EXTRA.length];
    // Colour of the filament currently loaded in the nozzle (from the MMU/AFC active slot), for tinting the extruder flame.
    const loadedColor = (p, sid) => {
      const m = p && p.mmu; if (!m || !Array.isArray(m.gates)) return null;
      let g = m.gates.find(x => x.tool_loaded && x.extruder === sid);     // per-nozzle (toolchanger): the lane loaded into this extruder
      const oneNozzle = (p.sensors || []).filter(s => /^extruder\d*$/.test(s.id)).length <= 1;
      if (!g && oneNozzle && sid === "extruder" && m.gate >= 0) g = m.gates[m.gate];   // single-nozzle fallback: the one active slot
      const c = g && g.color; return /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(c) ? c : null;
    };
    if (!cfg.chart) { }
    else if (window.echarts) {
      chart = echarts.init(chartEl, null, { renderer: "canvas" });
      new ResizeObserver(() => chart.resize()).observe(chartEl);
      const pauseBtn = document.createElement("button"); pauseBtn.type = "button"; pauseBtn.className = "pb-cpause"; pauseBtn.title = "Pause the chart"; pauseBtn.setAttribute("aria-pressed", "false");
      const PAUSE = PB.icon('<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'), PLAY = PB.icon('<path d="M7 5l12 7-12 7z"/>');
      pauseBtn.innerHTML = PAUSE;
      pauseBtn.onclick = () => { frozen = !frozen; pauseBtn.innerHTML = frozen ? PLAY : PAUSE; pauseBtn.title = frozen ? "Resume the chart" : "Pause the chart"; pauseBtn.setAttribute("aria-pressed", String(frozen)); if (!frozen) draw(); };
      chartEl.append(pauseBtn);
    } else chartEl.innerHTML = `<p class="pb-muted">Chart unavailable (vendor/echarts.min.js missing).</p>`;

    function draw() {
      if (!chart || frozen) return;
      const out = [], legend = [];
      for (const [id, s] of Object.entries(series)) {
        if (hidden.has(id)) continue;
        const color = colorOf(id);
        legend.push(s.name);
        out.push({ name: s.name, type: "line", showSymbol: false, data: s.temp, smooth: true, lineStyle: { width: 1.5, color }, itemStyle: { color }, areaStyle: { color, opacity: .06 } });
        if (s.hasTarget) out.push({ name: s.name + " target", type: "line", showSymbol: false, data: s.target,
                                    lineStyle: { width: 1, type: "dashed", color, opacity: .6 }, itemStyle: { color } });
      }
      const dark = document.documentElement.dataset.theme !== "light";
      const font = dark ? "rgba(255,255,255,0.65)" : "rgba(0,0,0,0.45)", fs = chartEl.clientWidth < 460 ? 13 : 14;
      const grid = { color: dark ? "#ffffff" : "#000000", opacity: .05 };
      chart.setOption({
        backgroundColor: "transparent", animation: false, textStyle: { color: font, fontFamily: "inherit", fontSize: fs },
        grid: { left: 16, right: 16, top: 34, bottom: 16, containLabel: true },
        tooltip: { trigger: "axis", backgroundColor: dark ? "rgba(15,15,15,0.75)" : "rgba(255,255,255,0.75)", borderColor: "transparent", textStyle: { color: font, fontSize: fs },
                   axisPointer: { type: "line", lineStyle: { color: dark ? "#ffffff" : "#000000", opacity: .5 } },
                   valueFormatter: v => v == null ? "—" : `${v.toFixed(1)}°C` },
        xAxis: { type: "time", max: "dataMax", min: v => Math.max(v.min, v.max - SPAN), axisTick: { show: false }, axisLine: { show: false }, splitLine: { show: true, lineStyle: grid },
                 axisLabel: { margin: 14, color: font, fontSize: fs, hideOverlap: true, formatter: v => {
                   const d = new Date(v), h12 = typeof hour12 === "function" ? hour12() : undefined;
                   return h12 !== true ? `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}` : d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: h12 });
                 } } },
        yAxis: { type: "value", name: "Temperature °C", nameTextStyle: { fontSize: fs, color: font, align: "left" }, nameGap: 8, minInterval: 20, maxInterval: 60,
                 min: e => { const m = Math.floor(e.min / 10) * 10; return m === e.min && m - 10 >= 0 ? m - 10 : m; },
                 max: e => { const m = Math.ceil(e.max / 10) * 10; return m === e.max ? m + 10 : m; },
                 axisLine: { show: false }, axisTick: { show: false }, splitLine: { show: true, lineStyle: grid },
                 axisLabel: { margin: 8, color: font, fontSize: fs, formatter: "{value}" }, boundaryGap: [0, "100%"] },
        series: out,
      }, { replaceMerge: ["series"] });
    }
    const cmd = (s, v) => s.id.startsWith("temperature_fan ")
      ? `SET_TEMPERATURE_FAN_TARGET TEMPERATURE_FAN=${s.id.slice(16)} TARGET=${v}`
      : `SET_HEATER_TEMPERATURE HEATER=${s.id.startsWith("heater_generic ") ? s.id.slice(15) : s.id} TARGET=${v}`;
    const presets = PB.parts.thermalsPresets(host, cmd);
    // ---- chamber preheat: runs the printer's own heat-up command (CHAMBER_HEAT by default), shows progress to the target ----
    const phBtn = host.querySelector("[data-a=preheat]"), phBox = host.querySelector(".pb-preheat");
    const dlg = PB.el("dialog", "bd-lib pb-xd pb-thdlg"); document.body.append(dlg);
    const PHASE = { heating: "Heating the chamber", finishing: "Chamber at target, waiting for the heat-up command to finish", ready: "Chamber ready",
                    printing: "Chamber ready, print started", failed: "Preheat failed" };
    phBtn.onclick = async () => {
      const p = PB.current(); if (!p) return;
      let cfgp = { command: "CHAMBER_HEAT", target: 50 };
      try { cfgp = await api(`/api/printers/${p.id}/preheat`); } catch {}
      if (PB.current()?.id !== p.id) return;   // switched to another printer while loading: don't open this one's dialog
      dlg.innerHTML = `<h3>Preheat the chamber</h3>
        <label class="pb-thf">Target <span><input type="number" min="20" max="120" step="1" data-f="target" value="${esc(cfgp.target)}"> °C</span></label>
        <label class="pb-thf">Bed <span><input type="number" min="0" max="150" step="1" data-f="bed" value="${esc(cfgp.bed ?? "")}" placeholder="—"> °C</span></label>
        <label class="pb-thf">Give up after <span><input type="number" min="5" max="240" step="5" data-f="wait" value="${esc(cfgp.wait ?? 60)}"> min</span></label>
        <label class="pb-thf">Start <input type="text" data-f="command" value="${esc(cfgp.command)}" spellcheck="false"></label>
        <label class="pb-thf">When warm <input type="text" data-f="finish" value="${esc(cfgp.finish || "")}" placeholder="optional, e.g. CHAMBER_HEAT_FINISH" spellcheck="false"></label>
        <label class="pb-thf">Stop <input type="text" data-f="stop" value="${esc(cfgp.stop || "")}" placeholder="optional, e.g. CHAMBER_HEAT_STOP" spellcheck="false"></label>
        <p class="pb-muted">Your printer's own macros, sent as typed; <code>{target}</code>, <code>{bed}</code> and <code>{timeout}</code> (the give-up time in seconds) are filled in.
        The bed is set first, then <b>Start</b> runs. Printer Buddy waits here for the chamber (not in the printer, so Klipper stays free),
        then runs <b>When warm</b> and starts the print if you asked it to. <b>Stop</b> runs when you stop waiting, it runs out of time,
        or the bed turns off. Keep Start short: one that waits for the chamber itself blocks the printer, so Stop can't get through until it's done.<br>
        E.g. <code>CHAMBER_HEAT_START BED_TEMP={bed} TIMEOUT={timeout}</code>, <code>CHAMBER_HEAT_FINISH</code>, <code>CHAMBER_HEAT_STOP</code>.</p>
        <div class="bd-libfoot"><button type="button" data-a="no">Cancel</button><button type="button" class="bd-primary" data-a="ok">Preheat</button></div>`;
      dlg.querySelector("[data-a=no]").onclick = () => dlg.close();
      dlg.querySelector("[data-a=ok]").onclick = async () => {
        const target = +dlg.querySelector("[data-f=target]").value, command = dlg.querySelector("[data-f=command]").value.trim();
        if (PB.current()?.id !== p.id) { dlg.close(); toast("You've switched printer: open Preheat chamber again"); return; }
        const bv = dlg.querySelector("[data-f=bed]").value, bed = bv === "" ? null : +bv;
        const f = k => dlg.querySelector(`[data-f=${k}]`).value.trim(), wait = +f("wait") || 60;
        try { await api(`/api/printers/${p.id}/preheat`, { method: "POST", body: JSON.stringify({ target, command, bed, wait, finish: f("finish"), stop: f("stop") }) }); dlg.close(); }
        catch (e) { toast(e.message); }
      };
      dlg.showModal();
    };
    host.querySelector("[data-a=phstop]").onclick = async () => {
      const p = PB.current(); if (!p?.preheat) return;
      // aimed at the run shown (by its start time), so it can't stop a newer preheat started meanwhile
      try { await api(`/api/printers/${p.id}/preheat?since=${encodeURIComponent(p.preheat.since)}`, { method: "DELETE" }); } catch (e) { toast(e.message); }
    };
    const showPreheat = p => {
      // no preheat while printing: a heat-up macro may home the printer and move the bed
      phBtn.hidden = p.chamber == null || ["printing", "paused"].includes(p.state) || !!(p.preheat && ["heating", "finishing"].includes(p.preheat.phase));
      const ph = p.preheat; phBox.hidden = !ph;
      if (!ph) return;
      const span = Math.max(1, ph.target - ph.start), done = Math.max(0, Math.min(1, ((p.chamber ?? ph.start) - ph.start) / span));
      const mins = Math.round((Date.now() / 1000 - ph.since) / 60);
      const bedTxt = ph.bed != null ? ` · bed ${p.bed != null ? p.bed.toFixed(0) : "?"} / ${ph.bed}°C` : "";
      phBox.querySelector(".pb-preheat-txt").innerHTML = `<b>${PHASE[ph.phase] || ph.phase}</b> · chamber ${p.chamber != null ? `${p.chamber.toFixed(1)}` : "?"} / ${ph.target}°C${bedTxt} · ${mins} min`
        + (ph.file ? ` · then prints ${esc(ph.file)}` : "") + (ph.error ? `<br><span class="pb-bad">${esc(ph.error)}</span>` : "");
      phBox.querySelector(".pb-preheat-bar i").style.width = `${Math.round((ph.phase === "heating" ? done : 1) * 100)}%`;
      const busy = ["heating", "finishing"].includes(ph.phase), stop = phBox.querySelector("[data-a=phstop]");
      stop.hidden = false; stop.textContent = busy ? "Stop waiting" : "Close";
      stop.textContent = busy ? (ph.stop ? "Stop" : "Stop waiting") : "Close";
      stop.title = busy ? (ph.stop ? `Stop waiting and run ${ph.stop.split(" ")[0]}` : "Stop waiting (a heat-up command already running on the printer carries on)") : "";
    };
    // ---- temperature alerts: a notification when a sensor goes over or under a limit ----
    host.querySelector("[data-a=alerts]").onclick = async () => {
      const p = PB.current(); if (!p) return;
      let data;
      try { data = await api(`/api/printers/${p.id}/temp-alerts`); } catch (e) { toast(e.message); return; }
      if (PB.current()?.id !== p.id) return;   // switched to another printer while loading
      const opts = sel => data.sensors.map(x => `<option value="${esc(x.id)}"${x.id === sel ? " selected" : ""}>${esc(x.name)}</option>`).join("");
      // filaments to pick from: the common types, plus whatever this printer has loaded now and any already used in a rule
      const loaded = [...(p.materials || []).map(m => m.type), ...((p.mmu && p.mmu.gates) || []).map(g => g.material)]
        .filter(t => t && t !== "NONE").map(t => String(t).toUpperCase().split(/[ _]/)[0]);
      const fils = [...new Set([...FILAMENTS, ...loaded, ...data.rules.map(r => r.material).filter(Boolean)])];
      const filOpts = sel => `<option value="">any filament</option>` +
        fils.map(f => `<option value="${esc(f)}"${f === sel ? " selected" : ""}>${esc(f)}</option>`).join("");
      const row = (r = {}) => `<div class="pb-alrow"><select data-f="sensor">${opts(r.sensor)}</select>
        <label>over <input type="number" data-f="above" step="1" value="${r.above ?? ""}" placeholder="—">°C</label>
        <label>under <input type="number" data-f="below" step="1" value="${r.below ?? ""}" placeholder="—">°C</label>
        <label class="bd-check"><input type="checkbox" data-f="printing"${r.printing ? " checked" : ""}> only while printing</label>
        <select data-f="material" title="Only while printing this filament"${r.printing ? "" : " disabled"}>${filOpts(r.material)}</select>
        <button type="button" data-a="del" title="Remove this alert">✕</button></div>`;
      dlg.innerHTML = `<h3>Temperature alerts</h3><p class="pb-muted">Sends a notification (your Notifications settings) and shows a message here when a sensor goes
        over or under its limit. Once per crossing; it can alert again after it's been 2°C back inside. "Under" limits on a print wait 10 minutes,
        so a chamber still warming up doesn't trigger it. Pick a filament to alert only while printing it (on a multi-nozzle printer,
        the nozzle in use; "PETG" also covers PETG HF and the like).</p>
        <div class="pb-alrows">${(data.rules.length ? data.rules : []).map(row).join("")}</div>
        <button type="button" data-a="add">Add an alert</button>
        <div class="bd-libfoot"><button type="button" data-a="no">Cancel</button><button type="button" class="bd-primary" data-a="ok">Save</button></div>`;
      const rows = dlg.querySelector(".pb-alrows");
      const wire = () => {
        for (const b of rows.querySelectorAll("[data-a=del]")) b.onclick = () => b.parentElement.remove();
        for (const c of rows.querySelectorAll("[data-f=printing]"))   // the filament only counts while printing
          c.onchange = () => { c.closest(".pb-alrow").querySelector("[data-f=material]").disabled = !c.checked; };
      };
      wire();
      dlg.querySelector("[data-a=add]").onclick = () => {
        const x = data.sensors.find(s => s.id.startsWith("tmc")) || data.sensors[0];
        rows.insertAdjacentHTML("beforeend", row({ sensor: x?.id, above: x?.id.startsWith("tmc") ? 80 : undefined })); wire();
      };
      dlg.querySelector("[data-a=no]").onclick = () => dlg.close();
      dlg.querySelector("[data-a=ok]").onclick = async () => {
        const num = v => v === "" ? null : +v;
        const rules = [...rows.querySelectorAll(".pb-alrow")].map(r => ({ sensor: r.querySelector("[data-f=sensor]").value,
          above: num(r.querySelector("[data-f=above]").value), below: num(r.querySelector("[data-f=below]").value),
          printing: r.querySelector("[data-f=printing]").checked,
          material: r.querySelector("[data-f=printing]").checked ? r.querySelector("[data-f=material]").value || null : null }))
          .filter(r => r.above != null || r.below != null);
        if (PB.current()?.id !== p.id) { dlg.close(); toast("You've switched printer: open Alerts again"); return; }
        try { await api(`/api/printers/${p.id}/temp-alerts`, { method: "PUT", body: JSON.stringify({ rules }) }); dlg.close(); toast("Temperature alerts saved"); }
        catch (e) { toast(e.message); }
      };
      dlg.showModal();
    };
    return {
      async open(id) {
        series = {}; lastPush = 0; key = "";
        presets.load(id);
        try {
          const { history, sensors } = await api(`/api/printers/${id}/temps`);
          if (id !== pageId) return;
          order = sensors.filter(s => s.kind !== "fan").map(s => s.id);
          const now = Date.now();
          for (const s of sensors.filter(s => s.kind !== "fan")) {
            const h = history[s.id] || {}, keep = SPAN / 1000;
            const temps = (h.temperatures || []).slice(-keep), targets = (h.targets || []).slice(-keep), t0 = now - (temps.length - 1) * 1000;
            series[s.id] = { name: nameOf(s), hasTarget: s.target != null, temp: temps.map((v, i) => [t0 + i * 1000, v]),
                             target: targets.map((v, i) => [t0 + i * 1000, v]) };
          }
        } catch {}
        draw();
      },
      shown() { chart?.resize(); },
      update(p) {
        const list = (p.sensors || []).filter(s => s.kind !== "fan"), live = p.connection === "online" && p.klippy_state === "ready";
        showPreheat(p);
        const k = list.map(s => s.id).join("|");
        if (k !== key) {
          key = k; order = list.map(s => s.id);
          body.innerHTML = list.length ? list.map(s => `<tr data-s="${esc(s.id)}"${hidden.has(s.id) ? ' class="off"' : ""}><td><button type="button" class="pb-tname" title="Show or hide on the graph"><span class="pb-ti" style="color:${colorOf(s.id)}">${PB.icon(iconOf(s.id))}</span>${esc(nameOf(s))}</button></td>
            <td class="r pb-muted" data-f="pw"></td><td class="r" data-f="now"></td>
            <td class="r">${s.target != null ? `<span class="pb-tin"><input type="number" min="0" max="400" inputmode="numeric" aria-label="${esc(nameOf(s))} target °C"><em>°C</em></span>` : `<span class="pb-muted">—</span>`}</td></tr>`).join("")
            : `<tr><td colspan="4" class="pb-muted">No temperatures (printer offline?)</td></tr>`;
          for (const row of body.querySelectorAll("tr[data-s]")) {
            row.querySelector(".pb-tname").onclick = () => {
              const id = row.dataset.s;
              if (hidden.has(id)) hidden.delete(id); else hidden.add(id);
              PB.store.set("pb-thermals-hidden", [...hidden]);
              row.classList.toggle("off", hidden.has(id));
              draw();
            };
            const inp = row.querySelector("input"); if (!inp) continue;
            inp.onkeydown = e => {
              if (e.key !== "Enter" || inp.value === "") return;
              const s = (PB.current()?.sensors || []).find(x => x.id === row.dataset.s);
              if (s) { gcode(cmd(s, Math.max(0, Math.round(+inp.value)))); inp.value = ""; inp.blur(); }
            };
          }
        }
        for (const s of list) {
          const row = body.querySelector(`tr[data-s="${CSS.escape(s.id)}"]`); if (!row) continue;
          const nowEl = row.querySelector("[data-f=now]");
          nowEl.textContent = !live ? "—" : s.temp != null ? `${s.temp.toFixed(1)}°C${s.target != null ? " /" : ""}` : "—";
          const env = !live ? [] : [s.humidity != null && `${s.humidity.toFixed(1)} %`, s.pressure != null && `${s.pressure.toFixed(1)} hPa`,
            s.gas != null && (s.gas_voc ? `VOC ${Math.round(s.gas)}` : ohms(s.gas))].filter(Boolean);
          for (const v of env) { const sm = document.createElement("small"); sm.className = "pb-muted"; sm.textContent = v; nowEl.append(document.createElement("br"), sm); }
          row.querySelector("[data-f=pw]").textContent = live && s.kind === "heater" && s.power != null ? `${Math.round(s.power * 100)}%` : "";
          const inp = row.querySelector("input");
          if (inp) { if (document.activeElement !== inp) inp.placeholder = s.target ? `${Math.round(s.target)}` : "0"; inp.disabled = !live || isBasic(); }
          if (/^extruder\d*$/.test(s.id)) { const ti = row.querySelector(".pb-ti"); if (ti) ti.style.color = loadedColor(p, s.id) || colorOf(s.id); }
        }
        if (!chart || Date.now() - lastPush < 1000 || !live) return;
        const now = lastPush = Date.now();
        for (const s of list) {
          if (s.temp == null) continue;
          const ser = series[s.id] ||= { name: nameOf(s), hasTarget: s.target != null, temp: [], target: [] };
          ser.temp.push([now, s.temp]); if (ser.hasTarget) ser.target.push([now, s.target ?? 0]);
          while (ser.temp.length && ser.temp[0][0] < now - SPAN) ser.temp.shift();
          while (ser.target.length && ser.target[0][0] < now - SPAN) ser.target.shift();
        }
        if (chartEl.offsetParent) draw();
      },
      destroy() { chart?.dispose(); presets.destroy(); dlg.remove(); },
    };
  },
});
