/* MIN story map. Every figure comes from data.js (analysis/build_story_data.py), which reads the
   same generated files as the main site. Nothing here is typed by hand except fixed facts of the law. */
(() => {
  const M = window.MIN, N = M.nums;
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const pct = (n) => `${Math.abs(Math.round(n))}%`;
  const sg = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const C = { min: "#931010", cmp: "#3566B0", core: "#3566B0", gray: "#8a847c", green: "#00844D", blue: "#3566B0", ochre: "#B07A1F" };

  const Z = N.zoning, zu = Z.main.units, zp = Z.main.projects, zuc = Z.ucVsCore.units, sp = N.main.projects;
  const b = N.built, share = (l) => Z.yearlyShare.find((y) => y.label === l);
  const before = Z.yearlyShare.filter((y) => ["2017–18", "2018–19", "2019–20", "2020–21", "2021–22"].includes(y.label));
  const gt = (x) => `${sg(x.gap)} points (${sg(x.gapLow)} to ${x.gapHigh})`;
  const delivered = M.delivered.features.map((f) => f.properties);
  const affAll = delivered.reduce((s, d) => s + d.aff, 0);

  const bars = Z.yearlyShare.map((y) => `<div style="display:grid;grid-template-columns:52px 1fr 30px;gap:6px;align-items:center;font-size:11.5px">
      <span style="color:var(--muted)">${y.label}</span>
      <span style="height:11px;width:${y.share * 2.4}%;background:${y.underMin ? C.min : "#b9b1a7"}"></span>
      <span>${y.share}%</span></div>`).join("");

  const STEPS = [
    {
      id: "overlay", k: "The rule",
      h: "Where MIN applies",
      body: `<p>The Mixed Income Neighborhoods overlay took effect on July 18, 2022. Inside it, a development of 10 or more homes
        must make 20% of them affordable: rentals to households earning up to 40% of the area median income, homes for sale up
        to 60%. At least 15% must be built on site. The ordinance provides no money toward those homes.</p>
        <p>It started at ${fmt(N.acres2022)} acres in parts of Council Districts 3 and 7. In April 2023 Council added the
        corridor from 54th to 63rd Street, another ${fmt(N.acres2023)} acres.</p>`,
      legend: [["fill", C.min, "MIN, July 2022"], ["fill", "#d98b84", "Added April 2023"], ["line", "#1a1a1a", "Council Districts 3 and 7"]],
      view: { center: [-75.175, 39.975], zoom: 11.2 },
      layers: ["overlay", "districts"],
    },
    {
      id: "delivered", k: "Four years",
      h: "What MIN has produced",
      big: String(N.minAffordable), bigLabel: "affordable homes under MIN&rsquo;s requirement, July 2022 to 2025",
      body: `<p>Four buildings have been finished under MIN, all in Kensington and Frankford. The City&rsquo;s 2025 Mixed
        Income Housing Program Report counts ${N.minAffordable} MIN affordable homes in them.</p>
        <p>Two of the four also used the City&rsquo;s voluntary density bonus, so they have some extra affordable homes. The
        report gives one total for each of those buildings and does not say how many came from each program.</p>
        <ol class="al">${delivered.map((d) => `<li><b>${d.n}</b><span>${d.a}</span><em>${d.u} homes, ${d.aff} affordable &middot; ${d.prog} &middot; finished ${String(d.co).slice(0, 4)}</em></li>`).join("")}</ol>`,
      bigClass: "",
      view: { fit: "delivered" },
      layers: ["overlay-faint", "delivered"],
    },
    {
      id: "built", k: "Everything finished",
      h: `${b.all.buildings} buildings, ${fmt(b.all.homes)} homes`,
      body: `<p>That is every building of 10 or more homes finished inside MIN since it took effect. Most were planned
        before it: ${N.filedBefore} of them filed their zoning applications before July 18, 2022, and so were not
        covered.</p>
        <p>${b.bonus.buildings} of those used the voluntary bonus instead: extra floor area in exchange for affordable homes kept
        for 50 years, at least 10% of the total, rented at 50% or 60% of area median income, or a payment to the Housing Trust
        Fund. ${b.subsidy.buildings} are subsidized housing. ${b.all.buildings - N.filedBefore} were filed after MIN took
        effect: the four buildings on the last map, a 32-home building financed with housing tax credits, and an 11-home
        conversion.</p>`,
      legend: [["dot", C.gray, `Filed before MIN (${b.before.buildings})`], ["dot", C.green, `Filed before MIN, voluntary bonus (${b.bonus.buildings})`],
        ["dot", C.blue, `Subsidized or tax-credit housing (${b.subsidy.buildings})`], ["dot", C.min, `Filed after MIN took effect, privately financed (${b.under.buildings})`]],
      note: "Circle size shows homes. Hover for each building. Filing dates are estimated from zoning permit numbers, or from the building permit where no zoning permit is on record.",
      view: { center: [-75.175, 39.975], zoom: 11.6 },
      layers: ["overlay-faint", "built"],
    },
    {
      id: "pipeline", k: "Still in line",
      h: "What has been approved since",
      body: `<p>Since July 2022, ${N.since.zoning + N.since.building + N.since.complete} projects of 10 or more homes inside MIN
        have received zoning permits. ${N.since.complete} are finished and ${N.since.building} have building permits.
        ${N.since.zoning} have only a zoning permit, holding ${fmt(N.zoningOnlyHomes)} homes. Some of these were filed before MIN
        and are not covered by it.</p>`,
      legend: [["dot", C.green, `Finished (${N.since.complete})`], ["dot", C.ochre, `Building permit (${N.since.building})`], ["dot", C.min, `Zoning permit only (${N.since.zoning})`]],
      view: { center: [-75.175, 39.975], zoom: 11.6 },
      layers: ["overlay-faint", "since"],
    },
    {
      id: "starts", k: "Private building",
      h: "Fewer homes proposed, most of all in West Philadelphia",
      big: `−${pct(zu.insideChg)}`, bigClass: "min", bigLabel: `homes in zoning permits inside MIN; −${pct(zu.controlChg)} in comparable areas`,
      body: `<p>MIN applies to projects whose zoning application was filed after July 18, 2022, so the test is the zoning
        permit, the point where a developer decides to try. In the four years before the 2021 tax-abatement rush, zoning
        permits inside MIN covered about ${fmt(zu.insideBase)} homes a year in projects of 10 or more. Under MIN, about
        ${fmt(zu.insidePost)}. In neighborhoods outside MIN with similar home prices, the drop was ${pct(zu.controlChg)}.</p>
        <p>The gap is ${gt(zu)} in homes and ${gt(zp)} in projects. Both ranges include zero, so across the overlay the
        drop cannot yet be separated from the citywide slump. It is concentrated in District 3, West Philadelphia, where
        the number of projects fell ${pct(Z.district3.projects.insideChg)}: a gap of ${gt(Z.district3.projects)}. In District 7,
        Kensington to Frankford, the drop matches comparable areas.</p>
        <p>Since July 2022, ${Z.kpi.private} privately financed projects of 10 or more homes filed under MIN&rsquo;s rules
        have received zoning permits inside it.</p>
        <p>Counted by construction start instead, which includes projects zoned before MIN, the gap is ${sp.gap} points.</p>`,
      legend: [["dot", C.min, "Inside MIN, zoning permit July 2022 to July 2026"], ["ring", C.min, "Inside MIN, July 2016 to July 2020"],
        ["dot", C.cmp, "Comparable areas, July 2022 to July 2026"], ["ring", C.cmp, "Comparable areas, July 2016 to July 2020"]],
      note: "Comparable areas: census tracts outside MIN whose home sale prices before 2020 fall in the range of the tracts inside it.",
      view: { center: [-75.16, 39.975], zoom: 11.2 },
      layers: ["overlay-faint", "starts"],
    },
    {
      id: "boom", k: "Before MIN",
      h: "A boom, then a slide",
      body: `<p>MIN neighborhoods were booming just before the overlay. From 2016&ndash;18 to 2018&ndash;20, projects in zoning
        permits rose ${Z.placebo2018.insideProjects}% inside MIN and fell ${pct(Z.placebo2018.controlProjects)} in comparable
        areas, so part of the later drop may be that boom ending.</p>
        <p>From 2017 to 2022, MIN neighborhoods had ${Math.min(...before.map((y) => y.share))}% to
        ${Math.max(...before.map((y) => y.share))}% of the large-project zoning permits in MIN and comparable areas. Under MIN
        the share was ${share("2022–23").share}% in the first year, when many permits had been applied for under the old rules,
        then ${share("2023–24").share}% and ${share("2024–25").share}%, and ${share("2025–26").share}% in the year to July 2026, with
        only ${share("2025–26").inside} projects. One year proves little, but the share has fallen, not recovered.</p>
        <div style="display:flex;flex-direction:column;gap:3px;margin:12px 0 4px">${bars}</div>
        <p class="note">Share of zoning permits for projects of 10+ homes in MIN and comparable areas that were inside MIN, by year from July. Red: under MIN.</p>`,
      legend: [["dot", C.min, "Inside MIN, zoning permit July 2022 to July 2026"], ["ring", C.min, "Inside MIN, July 2016 to July 2020"],
        ["dot", C.cmp, "Comparable areas, July 2022 to July 2026"], ["ring", C.cmp, "Comparable areas, July 2016 to July 2020"]],
      view: { center: [-75.16, 39.975], zoom: 11.2 },
      layers: ["overlay-faint", "starts"],
    },
    {
      id: "uc", k: "The sharpest drop",
      h: "University City stopped tracking Center City",
      big: `−${pct(zuc.insideChg)}`, bigClass: "min", bigLabel: `homes in zoning permits in University City; −${pct(zuc.controlChg)} in the Center City core`,
      body: `<p>University City is the one place outside Center City where high-rise housing has been built in volume, and it
        is inside MIN. In the four years before the abatement rush, zoning permits there covered ${N.zuc.uc.before.projects}
        projects of 10 or more homes, with ${fmt(N.zuc.uc.before.homes)} homes. In four years under MIN, ${N.zuc.uc.underMin.projects},
        with ${fmt(N.zuc.uc.underMin.homes)}. The Center City core went from ${fmt(N.zuc.core.before.homes)} homes to
        ${fmt(N.zuc.core.underMin.homes)}.</p>
        <p>The gap in homes is ${gt(zuc)}, a range that clears zero. The counts are small, and other causes, such as the wave
        of laboratory building in University City after 2021, have not been tested.</p>`,
      legend: [["dot", C.min, "University City, zoning permit July 2022 to July 2026"], ["ring", C.min, "University City, July 2016 to July 2020"],
        ["dot", C.core, "Center City core, July 2022 to July 2026"], ["ring", C.core, "Center City core, July 2016 to July 2020"],
        ["line", "#1a1a1a", "University City District; Center City core"]],
      view: { center: [-75.188, 39.954], zoom: 13.1 },
      layers: ["overlay-faint", "uc"],
    },
    {
      id: "cost", k: "The choice",
      h: "Fund it, or repeal it",
      big: `$${fmt(N.subsidy2br)}`, bigLabel: "a month to rent one new 2-bedroom at MIN&rsquo;s 40% of area median income",
      body: `<p>Whether or not MIN is what slowed private building, it has produced ${N.minAffordable} affordable homes in four
        years, so keeping it as it is buys neither housing nor affordability.</p>
        <p>MIN puts the whole cost of its affordable homes on the developer. In the average MIN neighborhood, renting a new
        2-bedroom at MIN&rsquo;s limit instead of at market costs about $${fmt(N.subsidy2br)} a month, $${fmt(N.subsidy2br * 12)} a
        year. The City can pay that difference, as Portland now does with tax exemptions, or drop the requirement.</p>
        <p>The voluntary bonus, which asks less and pays for itself with extra floor area, has produced far more:
        ${N.bonusAffordable} affordable homes citywide since 2017, and ${N.bonusRevenue} for the Housing Trust Fund.</p>`,
      view: { center: [-75.175, 39.975], zoom: 11.2 },
      layers: ["overlay", "districts"],
    },
  ];

  // ---------- cards
  const sc = document.getElementById("sc");
  for (const s of STEPS) {
    const el = document.createElement("section");
    el.className = "step"; el.dataset.id = s.id;
    el.innerHTML = `<div class="card"><div class="k">${s.k}</div><h2>${s.h}</h2>
      ${s.big ? `<div class="big ${s.bigClass || ""}">${s.big}</div><span>${s.bigLabel}</span><div style="height:14px"></div>` : ""}
      ${s.body}${s.note ? `<p class="note">${s.note}</p>` : ""}</div>`;
    sc.appendChild(el);
  }
  document.getElementById("method").innerHTML = [
    `Projects are zoning permits for new buildings or additions with 10 or more homes. Repeat permits on the same parcel
     within three years, and extensions of an earlier approval, are one project, dated by the first permit. Permits for
     antennas, canopies and similar work are left out. Homes come from the permit text or, where it gives none,
     Build Philly Now&rsquo;s project records.`,
    `Inside MIN means inside the boundary in force on the permit date. Ranges are 95% ranges from resampling census tracts
     3,000 times.`,
    `Revised December 15, 2026: an earlier version counted construction starts and missed 266 permit records whose parcel
     accounts the City retired after lots were merged. With them restored, the gap in starts is ${sp.gap} points. MIN
     applies at the zoning stage, so zoning permits are now the main measure.`,
    `Finished buildings: every building of 10+ homes with a certificate of occupancy since July 18, 2022 inside MIN, from City
     permits. Affordable homes are from the City&rsquo;s 2023 to 2025 Mixed Income Housing Program Reports.`,
    `Data as of ${N.asOf}. Full method, every test and the code: the Data and methods page.`,
  ].map((t) => `<li>${t}</li>`).join("");

  // ---------- map
  const map = new maplibregl.Map({
    container: "map", style: "https://tiles.openfreemap.org/styles/positron",
    center: [-75.175, 39.975], zoom: 11, attributionControl: false, scrollZoom: false, cooperativeGestures: false,
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

  const r = (homesExpr, k) => ["interpolate", ["linear"], ["sqrt", homesExpr], 3, 3 * k, 10, 7 * k, 22, 15 * k];
  const LAYERS = {
    overlay: ["overlay-fill", "overlay-line"], "overlay-faint": ["overlay-faint"], districts: ["districts-line"],
    delivered: ["delivered-circle", "delivered-num"], built: ["built-circle"], since: ["since-circle"],
    starts: ["starts-before", "starts-under"], uc: ["uc-before", "uc-under", "ucd-line", "core-line"],
  };

  map.on("load", () => {
    for (const k of ["overlay", "districts", "delivered", "built", "since", "projects", "core", "ucd", "ccCore"]) {
      map.addSource(k, { type: "geojson", data: M[k] });
    }
    const vis = { layout: { visibility: "none" } };
    map.addLayer({ id: "overlay-fill", type: "fill", source: "overlay", ...vis,
      paint: { "fill-color": ["match", ["get", "id"], "2023", "#d98b84", C.min], "fill-opacity": 0.32 } });
    map.addLayer({ id: "overlay-line", type: "line", source: "overlay", ...vis, paint: { "line-color": C.min, "line-width": 1 } });
    map.addLayer({ id: "overlay-faint", type: "fill", source: "overlay", ...vis, paint: { "fill-color": C.min, "fill-opacity": 0.08 } });
    map.addLayer({ id: "districts-line", type: "line", source: "districts", ...vis, paint: { "line-color": "#1a1a1a", "line-width": 1.4, "line-dasharray": [3, 2] } });
    map.addLayer({ id: "built-circle", type: "circle", source: "built", ...vis, paint: {
      "circle-radius": r(["get", "u"], 1),
      "circle-color": ["match", ["get", "g"], "bonus", C.green, "subsidy", C.blue, "under", C.min, C.gray],
      "circle-opacity": 0.8, "circle-stroke-color": "#fff", "circle-stroke-width": 1 } });
    map.addLayer({ id: "since-circle", type: "circle", source: "since", ...vis, paint: {
      "circle-radius": r(["get", "u"], 1),
      "circle-color": ["match", ["get", "s"], "complete", C.green, "building", C.ochre, C.min],
      "circle-opacity": 0.8, "circle-stroke-color": "#fff", "circle-stroke-width": 1 } });
    const ring = (id, src, filter, color) => map.addLayer({ id, type: "circle", source: src, filter, ...vis, paint: {
      "circle-radius": r(["get", "u"], 0.8), "circle-color": "rgba(0,0,0,0)", "circle-stroke-color": color, "circle-stroke-width": 1.2, "circle-stroke-opacity": 0.6 } });
    const dot = (id, src, filter, color) => map.addLayer({ id, type: "circle", source: src, filter, ...vis, paint: {
      "circle-radius": r(["get", "u"], 0.8), "circle-color": color, "circle-opacity": 0.85, "circle-stroke-color": "#fff", "circle-stroke-width": 0.8 } });
    const grpColor = ["match", ["get", "g"], "min", C.min, C.cmp];
    ring("starts-before", "projects", ["==", ["get", "p"], "before"], grpColor);
    dot("starts-under", "projects", ["==", ["get", "p"], "under"], grpColor);
    // University City: MIN projects inside the University City District, and the Center City core
    map.addSource("ucAll", { type: "geojson", data: { type: "FeatureCollection",
      features: M.projects.features.filter((f) => f.properties.uc).concat(M.core.features) } });
    const ucColor = ["match", ["get", "g"], "core", C.core, C.min];
    ring("uc-before", "ucAll", ["==", ["get", "p"], "before"], ucColor);
    dot("uc-under", "ucAll", ["==", ["get", "p"], "under"], ucColor);
    map.addLayer({ id: "ucd-line", type: "line", source: "ucd", ...vis, paint: { "line-color": "#1a1a1a", "line-width": 1.4 } });
    map.addLayer({ id: "core-line", type: "line", source: "ccCore", ...vis, paint: { "line-color": "#1a1a1a", "line-width": 1.4, "line-dasharray": [2, 2] } });
    map.addLayer({ id: "delivered-circle", type: "circle", source: "delivered", ...vis, paint: {
      "circle-radius": 11, "circle-color": C.green, "circle-stroke-color": "#fff", "circle-stroke-width": 2 } });
    map.addLayer({ id: "delivered-num", type: "symbol", source: "delivered", ...vis,
      layout: { visibility: "none", "text-field": ["to-string", ["get", "n"]], "text-size": 12, "text-font": ["Noto Sans Bold"], "text-allow-overlap": true },
      paint: { "text-color": "#fff" } });

    // hover
    const tip = document.getElementById("tip");
    const hover = ["built-circle", "since-circle", "starts-before", "starts-under", "uc-before", "uc-under", "delivered-circle"];
    const stageName = { zoning: "Zoning permit only", building: "Building permit", complete: "Finished" };
    for (const id of hover) {
      map.on("mousemove", id, (e) => {
        const q = e.features[0].properties;
        let t = `<b>${q.a}</b><br>${fmt(q.u)} homes`;
        if (id === "built-circle") t += `, finished ${q.y}<br>${q.n}`;
        else if (id === "since-circle") t += `<br>${stageName[q.s] || q.s}`;
        else if (id === "delivered-circle") t += `, ${q.aff} affordable<br>${q.prog}`;
        else t += `, zoning permit ${q.y}`;
        tip.innerHTML = t; tip.style.display = "block";
        tip.style.left = `${e.point.x + 12}px`; tip.style.top = `${e.point.y + 12}px`;
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", id, () => { tip.style.display = "none"; map.getCanvas().style.cursor = ""; });
    }
    ready = true;
    setStep(current || STEPS[0], true);
  });

  // ---------- scroll
  const lg = document.getElementById("lg");
  let current = null, ready = false;
  const setStep = (s, force) => {
    if (!force && current === s) return;
    current = s;
    document.querySelectorAll(".step").forEach((el) => el.classList.toggle("on", el.dataset.id === s.id));
    lg.innerHTML = (s.legend || []).map(([kind, color, label]) => {
      const style = kind === "fill" ? `background:${color};opacity:.55` : kind === "line" ? `height:0;border-top:2px dashed ${color}`
        : kind === "ring" ? `border:1.5px solid ${color};background:transparent` : `background:${color}`;
      return `<div class="lg"><i class="${kind === "line" || kind === "fill" ? "" : "dot"}" style="${style}"></i>${label}</div>`;
    }).join("");
    if (!ready) return;
    const on = new Set(s.layers.flatMap((k) => LAYERS[k]));
    for (const ids of Object.values(LAYERS)) for (const id of ids) map.setLayoutProperty(id, "visibility", on.has(id) ? "visible" : "none");
    const mobile = window.innerWidth <= 800;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1400;
    if (s.view.fit) {
      const xy = M[s.view.fit].features.map((f) => f.geometry.coordinates);
      const lo = [Math.min(...xy.map((c) => c[0])), Math.min(...xy.map((c) => c[1]))];
      const hi = [Math.max(...xy.map((c) => c[0])), Math.max(...xy.map((c) => c[1]))];
      map.fitBounds([lo, hi], { padding: mobile ? 40 : 110, maxZoom: 14, duration });
    } else {
      map.flyTo({ ...s.view, zoom: s.view.zoom - (mobile ? 0.8 : 0), duration });
    }
  };

  const bar = document.getElementById("bar");
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.width = `${(h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100}%`;
    const mid = window.innerHeight * (window.innerWidth <= 800 ? 0.62 : 0.5);
    let pick = STEPS[0];
    document.querySelectorAll(".step").forEach((el, i) => { if (el.getBoundingClientRect().top < mid) pick = STEPS[i]; });
    setStep(pick);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
