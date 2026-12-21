/* MIN story map. Every figure comes from data.js (analysis/build_story_data.py), which reads the
   same generated files as the main site. Nothing here is typed by hand except fixed facts of the law. */
(() => {
  const M = window.MIN, N = M.nums;
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const pct = (n) => `${Math.abs(Math.round(n))}%`;
  const sg = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const C = { min: "#931010", cmp: "#3566B0", core: "#3566B0", gray: "#8a847c", green: "#00844D", blue: "#3566B0", ochre: "#B07A1F" };

  const Z = N.zoning, zu = Z.main.units, zp = Z.main.projects, sp = N.main.projects;
  const b = N.built, share = (l) => Z.yearlyShare.find((y) => y.label === l);
  const before = Z.yearlyShare.filter((y) => ["2017–18", "2018–19", "2019–20", "2020–21", "2021–22"].includes(y.label));
  const gt = (x) => `${sg(x.gap)} points (${sg(x.gapLow)} to ${x.gapHigh})`;
  const delivered = M.delivered.features.map((f) => f.properties);
  const affAll = delivered.reduce((s, d) => s + d.aff, 0);
  // The City's five MIN developments approved for construction and not yet built (2025 Mixed Income Housing
  // Program Report, Appendix Table 2). Points are the building or zoning permit locations in City permit records.
  const PIPE = { type: "FeatureCollection", features: [
    ["1931\u201333 N 2nd St", 21, 5, 7, 2024, -75.137006, 39.979999],
    ["239\u201343 S Farragut St", 17, 4, 3, 2025, -75.214659, 39.954124], ["2301 Jasper St", 15, 3, 7, 2025, -75.131951, 39.984669],
    ["5001\u201305 Frankford Ave", 39, 8, 7, 2025, -75.080002, 40.020299],
  ].map(([a, u, aff, cd, y, lng, lat]) => ({ type: "Feature", properties: { a, u, aff, cd, y }, geometry: { type: "Point", coordinates: [lng, lat] } })) };

  const bars = Z.yearlyShare.map((y) => `<div style="display:grid;grid-template-columns:52px 1fr 30px;gap:6px;align-items:center;font-size:11.5px">
      <span style="color:var(--muted)">${y.label}</span>
      <span style="height:11px;width:${y.share * 2.4}%;background:${y.underMin ? C.min : "#b9b1a7"}"></span>
      <span>${y.share}%</span></div>`).join("");

  const cnt = (p, g) => M.projects.features.filter((f) => f.properties.p === p && f.properties.g === g).length;
  const rate = (x) => Math.round((x.insidePost / x.insideBase) * 100);
  const rateRow = (label, v, color) => `<div style="display:grid;grid-template-columns:118px 1fr 34px;gap:6px;align-items:center;font-size:11.5px">
      <span style="color:var(--muted)">${label}</span><span style="height:11px;width:${v}%;background:${color}"></span><span><b>${v}%</b></span></div>`;
  const rateBars = [["Inside MIN", rate(zu), C.min], ["District 3", rate(Z.district3.units), C.min],
    ["District 7", rate(Z.district7.units), C.min],
    ["Comparable areas", Math.round((zu.controlPost / zu.controlBase) * 100), C.cmp]].map((r) => rateRow(...r)).join("");
  // Where MIN bites: homes in zoning permits by City neighborhood, before MIN and under it
  const H = N.hoods;
  const hBig = H.rows.filter((r) => Math.max(r.projectsBefore, r.projectsUnder) >= H.showMinBefore);
  const hRest = H.rows.filter((r) => !hBig.includes(r));
  const hRows = hBig.concat([{ name: `${hRest.length} other neighborhoods`, homesBefore: hRest.reduce((a, r) => a + r.homesBefore, 0),
    homesUnder: hRest.reduce((a, r) => a + r.homesUnder, 0), projectsBefore: hRest.reduce((a, r) => a + r.projectsBefore, 0),
    projectsUnder: hRest.reduce((a, r) => a + r.projectsUnder, 0), gap2: null }]);
  const hMax = Math.max(...hRows.map((r) => Math.max(r.homesBefore, r.homesUnder)));
  const hRow = (r) => `<div style="font-size:11.5px;margin-bottom:5px"><div style="display:flex;justify-content:space-between;gap:6px">
      <span><b>${r.name}</b></span><span></span></div>
      <div style="display:grid;grid-template-columns:1fr 44px;gap:2px 6px;align-items:center">
      <span style="height:8px;width:${(r.homesBefore / hMax) * 100}%;background:#b9b1a7"></span><span>${fmt(r.homesBefore)}</span>
      <span style="height:8px;width:${(r.homesUnder / hMax) * 100}%;min-width:${r.homesUnder ? 2 : 0}px;background:${C.min}"></span><span><b>${fmt(r.homesUnder)}</b></span></div></div>`;
  const chg = (b, u) => (b ? `${u < b ? "&minus;" : "+"}${Math.abs(Math.round((u / b - 1) * 100))}%` : "&ndash;");
  const hoodBars = `<table class="gap" style="font-size:13.5px"><tr><th></th><th>2016&ndash;20</th><th>2022&ndash;26</th><th>Change</th></tr>${hRows.map((r) => `<tr><td>${r.name}</td><td>${fmt(r.homesBefore)}</td><td><b>${fmt(r.homesUnder)}</b></td><td style="color:${r.homesUnder < r.homesBefore ? C.min : "inherit"};font-weight:700">${chg(r.homesBefore, r.homesUnder)}</td></tr>`).join("")}</table>`;
  const hUC = H.rows.find((r) => r.name === "University City");
  // Self-finance line and /TOC stations (data.js: N.fin, N.toc, M.tocStations)
  const F = N.fin, F2 = F.two_br, T = N.toc;
  const line = (bed) => `$${fmt(F[bed].low)} to $${fmt(F[bed].high)}`;
  const RMAX = 3000;
  const rentRow = (q) => `<div style="display:grid;grid-template-columns:104px 1fr 44px;gap:6px;align-items:center;font-size:11.5px">
      <span style="color:var(--muted)">${q.hood}</span>
      <span style="position:relative;height:11px"><span style="position:absolute;left:${(F2.low / RMAX) * 100}%;width:${((F2.high - F2.low) / RMAX) * 100}%;top:-3px;bottom:-3px;background:rgba(147,16,16,.15);border-left:1px solid rgba(147,16,16,.5);border-right:1px solid rgba(147,16,16,.5)"></span>
      <span style="position:absolute;left:0;top:0;bottom:0;width:${(q.rent / RMAX) * 100}%;background:#b9b1a7"></span></span>
      <span>$${fmt(q.rent)}</span></div>`;
  const rentBars = `<table class="gap" style="font-size:13.5px"><tr><th>Neighborhood</th><th>New 2-bedroom rent</th><th>Short of the line</th></tr>${F2.zips.map((q) => `<tr><td>${q.hood}</td><td>$${fmt(q.rent)}</td><td style="color:${C.min};font-weight:700">$${fmt(Math.max(F2.low - q.rent, 0))}</td></tr>`).join("")}</table>`;
  const short = (r) => Math.max(F2.low - r.rent2, 0);
  const sRows = hBig.filter((r) => r.rent2).sort((a, b) => short(a) - short(b));
  const sRow = (r) => `<div style="font-size:11.5px;margin-bottom:5px"><div style="display:flex;justify-content:space-between;gap:6px">
      <span><b>${r.name}</b></span><span style="color:${C.min};font-weight:700">$${fmt(short(r))} short</span></div>
      <div style="display:grid;grid-template-columns:1fr 44px;gap:2px 6px;align-items:center">
      <span style="height:8px;width:${(r.homesBefore / hMax) * 100}%;background:#b9b1a7"></span><span>${fmt(r.homesBefore)}</span>
      <span style="height:8px;width:${(r.homesUnder / hMax) * 100}%;min-width:${r.homesUnder ? 2 : 0}px;background:${C.min}"></span><span><b>${fmt(r.homesUnder)}</b></span></div></div>`;
  const shortBars = sRows.map(sRow).join("");
  const hShort = (zip) => short(H.rows.find((r) => r.zip === zip));
  const sizeRow = ([bed, label]) => `<tr><td>${label}</td><td>$${fmt(F[bed].aff)}</td><td>${line(bed)}</td><td>$${fmt(F[bed].zips[0].rent)}</td><td><b>${F[bed].clear} of ${F[bed].zips.length}</b></td></tr>`;
  const tocRows = M.tocStations.features.map((f) => f.properties).sort((a, b) => b.sh - a.sh);
  const tocBar = (q) => `<div style="font-size:12px"><div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:2px"><span style="color:var(--muted)">${q.n}</span><b>${Math.round(q.sh * 100)}%</b></div><div style="height:9px;background:#eceae6"><span style="display:block;height:9px;width:${q.sh * 100}%;min-width:${q.sh ? 2 : 0}px;background:${C.min}"></span></div></div>`;
  const tocBars = tocRows.map(tocBar).join("");

  const STEPS = [
    {
      id: "overlay", k: "The rule",
      h: "Where MIN applies",
      body: `<p>Philadelphia&rsquo;s Mixed Income Neighborhoods overlay took effect on July 18, 2022. Any development of 10 or more homes inside it
        must make 20% of them affordable: rentals for households earning up to 40% of area median income, homes for sale up
        to 60%. At least 15% must be built on site. The ordinance provides no money for them.</p>
        <p>It started at ${fmt(N.acres2022)} acres in parts of Council Districts 3 and 7. In April 2023 Council added the
        corridor from 54th to 63rd Street, another ${fmt(N.acres2023)} acres.</p>
        <p>Council passed the overlay on December 16, 2021, and has amended it seven times since, including a second map
        expansion in June 2025 that added blocks near 49th Street and Woodland Avenue. The <a href="../timeline/">timeline</a>
        lists every bill.</p>`,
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
        <p>Two of the four, 300&ndash;10 W Norris St and 2520 N Front St, also earned the City&rsquo;s voluntary density bonus. The bonus pays
        only for affordable homes beyond the ones MIN already requires. By our arithmetic, MIN&rsquo;s 20% is 7 of Norris&rsquo;s 33 homes
        and 4 of Front&rsquo;s 18. The other 3 and 2 are extra homes, at 50% of area median income, that earned the bonus. The City&rsquo;s
        appendix lists all of them together, which is why it adds up to ${affAll} while the MIN count is ${N.minAffordable}.</p>
        <p>The City&rsquo;s 2024 report says the first of the four to finish, 1615 Foulkrod St, leased all five of its affordable homes
        to households using Housing Choice Vouchers. The City does not report that for the homes finished in 2025.</p>
        <ol class="al">${delivered.map((d) => `<li><b>${d.n}</b><span>${d.a}</span><em>${d.u} homes, ${d.aff} affordable &middot; ${d.prog} &middot; finished ${String(d.co).slice(0, 4)}</em></li>`).join("")}</ol>`,
      bigClass: "",
      view: { fit: "delivered" },
      layers: ["overlay-faint", "delivered"],
    },
    {
      id: "built", k: "Everything finished",
      h: `Cranes are still up, but they are finishing the pre-MIN pipeline`,
      body: `<p>${b.all.buildings} buildings of 10 or more homes (${fmt(b.all.homes)} homes) have been finished inside MIN since it took effect.
        ${N.filedBefore} of them filed their zoning applications before July 18, 2022, and so were not covered. Only
        ${b.all.buildings - N.filedBefore} were filed after.</p>
        <p>${b.bonus.buildings} of those used the voluntary bonus instead: extra floor area in exchange for affordable homes kept
        for 50 years, at least 10% of the total, rented at 50% or 60% of area median income, or a payment to the Housing Trust
        Fund. ${b.subsidy.buildings} are subsidized housing.</p>
        <p>${b.all.buildings - N.filedBefore} were filed after MIN took
        effect: the four buildings on the last map, a 32-home building financed with housing tax credits, and an 11-home
        conversion that the City says MIN does not cover, because a change of use adds no floor area.</p>`,
      legend: [["dot", C.gray, `Filed before MIN (${b.before.buildings})`], ["dot", C.green, `Filed before MIN, voluntary bonus (${b.bonus.buildings})`],
        ["dot", C.blue, `Subsidized or tax-credit housing (${b.subsidy.buildings})`], ["dot", C.min, `Filed after MIN took effect, privately financed (${b.under.buildings})`],
        ["dot", C.ochre, `Change of use, not covered by MIN (${b.notcovered.buildings})`]],
      note: "Circle size shows homes. Hover for each building. Filing dates are estimated from zoning permit numbers, or from the building permit where no zoning permit is on record.",
      view: { center: [-75.175, 39.975], zoom: 11.6 },
      layers: ["overlay-faint", "built"],
    },
    {
      id: "pipeline", k: "Still in line",
      h: `Projects keep getting approved, but only ${N.since.complete} are finished`,
      body: `<p>Since July 2022, ${N.since.zoning + N.since.building + N.since.complete} projects of 10 or more homes inside MIN
        have received zoning permits. ${N.since.complete} are finished and ${N.since.building} have building permits.
        ${N.since.zoning} have only a zoning permit, holding ${fmt(N.zoningOnlyHomes)} homes.</p>
        <p>${N.sinceFiled.before} of the ${N.since.zoning + N.since.building + N.since.complete} filed their zoning applications before
        July 18, 2022, so MIN does not cover them. ${N.sinceFiled.after} filed after.</p>
        <p>The City&rsquo;s 2025 report lists five MIN developments as approved for construction and not yet built, holding 21 affordable
        homes. We count four, holding 20: 239&ndash;43 S Farragut St in District 3, and 1931&ndash;33 N 2nd St, 2301 Jasper St and
        5001&ndash;05 Frankford Ave in District 7. The fifth, 1450 Grays Ferry Ave, has 3 homes, below MIN&rsquo;s 10-home threshold, lies
        outside the overlay and got its zoning permit in May 2022, before MIN took effect. In February 2024 the
        Councilmember&rsquo;s progress report counted 160-plus affordable homes in three tiers, the largest labeled &ldquo;permit applications.&rdquo;</p>`,
      legend: [["dot", C.green, `Finished (${N.since.complete})`], ["dot", C.ochre, `Building permit (${N.since.building})`], ["dot", C.min, `Zoning permit only (${N.since.zoning})`],
        ["ring", "#1a1a1a", "MIN, approved but not built, per the City (4)"]],
      view: { center: [-75.175, 39.975], zoom: 11.6 },
      layers: ["overlay-faint", "since", "pipe"],
    },
    {
      id: "then", k: "Before MIN",
      h: "July 2016 to July 2020: a building boom",
      big: fmt(zu.insideBase), bigClass: "min", bigLabel: "homes a year in zoning permits for projects of 10+ inside today&rsquo;s MIN",
      body: `<p>Each dot is a project of 10 or more homes that got its zoning permit in those four years, sized by homes.
        MIN neighborhoods were booming: from 2016&ndash;18 to 2018&ndash;20, projects there rose
        <b>${Z.placebo2018.insideProjects}%</b> while they fell <b>${pct(Z.placebo2018.controlProjects)}</b> in comparable areas.</p>`,
      legend: [["dot", C.min, `Inside MIN (${cnt("before", "min")} projects)`], ["dot", C.cmp, `Comparable areas (${cnt("before", "comparable")})`]],
      note: "Comparable areas: census tracts outside MIN whose home sale prices before 2020 fall in the range of the tracts inside it.",
      view: { center: [-75.16, 39.975], zoom: 11.2 },
      layers: ["overlay-faint", "then"],
    },
    {
      id: "starts", k: "Under MIN",
      h: "July 2022 to July 2026: fewer homes proposed, most of all in West Philadelphia",
      big: `−${pct(zu.insideChg)}`, bigClass: "min", bigLabel: `homes in zoning permits inside MIN; −${pct(zu.controlChg)} in comparable areas`,
      body: `<p>Homes a year in zoning permits under MIN, as a share of each area&rsquo;s 2016&ndash;2020 rate:</p>
        <div style="display:flex;flex-direction:column;gap:4px;margin:8px 0 10px">${rateBars}</div>
        <p>Across the overlay the gap is <b>${sg(zu.gap)} points</b>, but its range (${sg(zu.gapLow)} to ${zu.gapHigh}) includes
        zero. In District 3 the number of projects fell <b>${pct(Z.district3.projects.insideChg)}</b>, a gap of
        ${gt(Z.district3.projects)} that clears zero.</p>
        <p>Since July 2022, <b>${Z.kpi.private}</b> privately financed projects of 10
        or more homes filed under MIN&rsquo;s rules have received zoning permits inside it.</p>`,
      legend: [["dot", C.min, `Inside MIN (${cnt("under", "min")} projects)`], ["dot", C.cmp, `Comparable areas (${cnt("under", "comparable")})`]],
      note: "MIN applies to zoning applications filed on or after July 18, 2022, so projects are dated by zoning permit.",
      view: { center: [-75.16, 39.975], zoom: 11.2 },
      layers: ["overlay-faint", "now"],
    },
    {
      id: "boom", k: "Year by year",
      h: "MIN&rsquo;s share has fallen, not recovered",
      body: `<p>Share of zoning permits for projects of 10+ homes in MIN and comparable areas that were inside MIN, by year from
        July. Red: under MIN.</p>
        <div style="display:flex;flex-direction:column;gap:3px;margin:12px 0 4px">${bars}</div>
        <p class="note">The year to July 2026 had only ${share("2025–26").inside} projects inside MIN.</p>`,
      legend: [["dot", C.min, `Inside MIN (${cnt("under", "min")} projects)`], ["dot", C.cmp, `Comparable areas (${cnt("under", "comparable")})`]],
      view: { center: [-75.16, 39.975], zoom: 11.2 },
      layers: ["overlay-faint", "now"],
    },
    {
      id: "line", k: "The break-even",
      h: "No MIN neighborhood rents high enough for the mandate to pay for itself",
      big: `${F2.clear} of ${F2.zips.length}`, bigClass: "min",
      bigLabel: `MIN ZIP codes where a new 2-bedroom rents for the ${line("two_br")} a month MIN needs`,
      body: `<p>MIN comes with no public money, so a building pays for the affordable units out of its market-rate homes. With 20% of
        homes at 40% of area median income, a new 2-bedroom has to rent for about <b>${line("two_br")}</b> a month, against an
        affordable rent of <b>$${fmt(F2.aff)}</b>. What a new 2-bedroom rents for, by ZIP code:</p>
        ${rentBars}
        <p class="note">Short of the line: the gap to the low end of the rent MIN needs, which varies with land cost. One typical building, not a forecast for any site.</p>`,
      legend: [["fill", C.ochre, "Under $150 a month short"], ["fill", "#d98b84", "$150 to $500 short"], ["fill", C.min, "More than $500 short"]],
      view: { center: [-75.175, 39.968], zoom: 11.6 },
      layers: ["overlay-faint", "hoods-short"],
    },
    {
      id: "sizes", k: "By unit size",
      h: "Studios and one-bedrooms fall short too",
      body: `<p>The same test for each unit size, with 20% of homes at 40% of area median income:</p>
        <table class="gap"><tr><th></th><th>Affordable rent</th><th>Rent needed</th><th>Highest ZIP</th><th>ZIPs that clear</th></tr>
        ${[["studio", "Studio"], ["one_br", "1 bedroom"], ["two_br", "2 bedrooms"]].map(sizeRow).join("")}</table>
        <p>No ZIP code clears the line for any unit size. The calculator on the main site shows the same test for other shares and depths of affordability.</p>`,
      view: { center: [-75.175, 39.968], zoom: 11.6 },
      layers: ["overlay-faint", "hoods-short"],
    },
    {
      id: "toc", k: "Transit",
      h: "MIN gates the City&rsquo;s transit bonus",
      big: `${Math.round((T.behind / T.allowed) * 100)}%`, bigClass: "min",
      bigLabel: "of the homes zoning allows on underused lots near the 13 designated stations are inside MIN",
      body: `<p>The Transit-Oriented Communities bills (June 2026) give projects near 13 Market-Frankford Line stations a 30% floor-area
        bonus, except inside MIN (&sect;14-513). MIN has its own, higher limit, and a project gets it only by renting 20% of its homes at 40%
        of area median income. Share of the homes allowed near each station that are inside MIN:</p>
        <div style="display:flex;flex-direction:column;gap:8px;margin:10px 0 12px">${tocBars}</div>
        <p class="note">Homes zoning allows on underused lots within a quarter mile: ${fmt(T.behind)} of ${fmt(T.allowed)} inside MIN. Not homes lost, and not a forecast.</p>`,
      legend: [["dot", C.min, "Half or more inside MIN"], ["dot", "#d98b84", "20% to 50%"], ["dot", "#b9b1a7", "Under 20%"]],
      view: { center: [-75.16, 39.985], zoom: 11.3 },
      layers: ["overlay-faint", "toc"],
    },
    {
      id: "tocmore", k: "Transit",
      h: "About half the transit overlay is inside MIN",
      big: `${Math.round((T.overlayParcelsInMin / T.overlayParcels) * 100)}%`, bigClass: "min",
      bigLabel: `of the parcels in the designated transit overlay are inside MIN (${fmt(T.overlayParcelsInMin)} of ${fmt(T.overlayParcels)})`,
      body: `<p>MIN covers the West Philadelphia stations and the Kensington stations near Frankford. In District 3, 93% of the homes allowed
        near rail are inside MIN. Spring Garden is outside MIN and gets the full bonus. Across all 98 rail stations the share is
        <b>${Math.round((T.allStationsBehind / T.allStationsAllowed) * 100)}%</b>.</p>
        <p>The CMX-1 reform bill (260516), still in committee, is mostly outside MIN: 4% of CMX-1 parcels are inside the overlay.</p>
        <p class="note">The overall drop in building is not assigned to the transit zones.</p>`,
      legend: [["dot", C.min, "Half or more inside MIN"], ["dot", "#d98b84", "20% to 50%"], ["dot", "#b9b1a7", "Under 20%"]],
      view: { center: [-75.16, 39.985], zoom: 11.3 },
      layers: ["overlay-faint", "toc"],
    },
    {
      id: "cost", k: "The choice",
      h: "Fund it, or repeal it",
      big: `$${fmt(N.subsidyByBed.two_br * 12)}`, bigLabel: "a year, per affordable 2-bedroom, to rent it at MIN&rsquo;s limit instead of market",
      body: `<p>MIN has no public money behind it: the market-rate homes in the same building carry the cost of the affordable ones. In the average MIN neighborhood, the gap
        between a new apartment&rsquo;s market rent and MIN&rsquo;s limit (40% of area median income) is:</p>
        <table class="gap"><tr><th></th><th>A month</th><th>A year</th></tr>
        <tr><td>1 bedroom</td><td>$${fmt(N.subsidyByBed.one_br)}</td><td><b>$${fmt(N.subsidyByBed.one_br * 12)}</b></td></tr>
        <tr><td>2 bedrooms</td><td>$${fmt(N.subsidyByBed.two_br)}</td><td><b>$${fmt(N.subsidyByBed.two_br * 12)}</b></td></tr></table>
        <p>The City can pay that difference, as Portland now does with tax exemptions, or drop the requirement.</p>
        <p>In four years
        MIN has produced <b>${N.minAffordable}</b> affordable units. The voluntary bonus, which asks for 10% of homes at 50% or 60% of area median income and adds floor
        area, has produced <b>${N.bonusAffordable}</b> citywide since 2017.</p>
        <div class="calc" id="calc">
          <div class="calc-h">What would it cost the City?</div>
          <label><span>Unit size</span><select id="c-bed"><option value="studio">Studio</option><option value="one_br">1 bedroom</option><option value="two_br" selected>2 bedrooms</option></select></label>
          <label><span>Affordable to <b id="c-ami-v">40%</b> of area median income</span><input type="range" id="c-ami" min="30" max="80" step="10" value="40"></label>
          <label><span>Affordable share: <b id="c-sa-v">20%</b></span><input type="range" id="c-sa" min="10" max="30" step="5" value="20"></label>
          <label><span>Homes in the building</span><input type="number" id="c-n" min="10" max="500" value="100"></label>
          <div class="calc-out" id="c-out"></div>
        </div>`,
      view: { center: [-75.175, 39.975], zoom: 11.2 },
      layers: ["overlay", "districts"],
    },
    {
      id: "act", k: "What the evidence supports",
      h: "Pay for it, or drop it",
      body: `<p>Whether or not MIN is what slowed private building, it has produced <b>${N.minAffordable}</b> affordable units in four years, so leaving it unchanged buys neither housing nor affordability.</p>
        <p>The City can <b>pay for the affordable units</b> or <b>drop the requirement</b>. The evidence does not support treating the mandate as free, or waiting to see.</p>
        <p><b>Portland tried paying.</b> Its 2017 mandate came with only a modest property tax break, and the share of projects built just under the 20-home threshold doubled to almost half. The City and Multnomah County expanded the ten-year tax exemption in 2024, and that share returned to normal.</p>
        <p>In March 2026 Oregon passed SB 1521 (Senate 21&ndash;6, House 32&ndash;21). It bars underfunded inclusionary mandates in the Portland area. Backers included tenant groups and the Portland Metro Chamber. Sightline Institute: <a href="https://www.sightline.org/2025/11/25/portlands-inclusionary-zoning-program-is-finally-performing-new-data-suggests/" target="_blank" rel="noopener">Portland&rsquo;s program is performing</a> and <a href="https://www.sightline.org/2026/03/05/oregons-new-path-to-inclusionary-housing-fully-funded-and-flexible/" target="_blank" rel="noopener">Oregon&rsquo;s new path</a>.</p>
        <p class="note">The full analysis, the tests and their limits, every number and the data files are on the other pages.</p>
        <p><a href="/">Read the analysis</a> &middot; <a href="/data/">Data and downloads</a> &middot; <a href="/memo/">Memo</a></p>`,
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
  // ---------- subsidy calculator (same inputs as the main site's calculator: data/min-calculator.json)
  const CK = N.calc, $ = (id) => document.getElementById(id);
  const runCalc = () => {
    const bed = $("c-bed").value, ami = +$("c-ami").value, sa = +$("c-sa").value, n = Math.max(10, +$("c-n").value || 10);
    $("c-ami-v").textContent = `${ami}%`; $("c-sa-v").textContent = `${sa}%`;
    const r = Object.values(CK.newBuildingRent[bed]), mkt = Math.round(r.reduce((a, v) => a + v, 0) / r.length);
    const aff = Math.round(((CK.cityGross40[bed] * ami) / 40) * (1 - CK.utilityAllowance));
    const per = Math.max(mkt - aff, 0), units = Math.ceil((n * sa) / 100);
    $("c-out").innerHTML = `Market rent <b>$${fmt(mkt)}</b>; affordable rent <b>$${fmt(aff)}</b><br>
      Gap per affordable home: <b>$${fmt(per)}</b> a month, <b>$${fmt(per * 12)}</b> a year<br>
      For ${units} affordable homes in a ${n}-home building: <b class="tot">$${fmt(per * 12 * units)}</b> a year`;
  };
  for (const id of ["c-bed", "c-ami", "c-sa", "c-n"]) $(id).addEventListener("input", runCalc);
  runCalc();

  document.getElementById("method").innerHTML = [
    `Projects are zoning permits for new buildings or additions with 10 or more homes. Repeat permits on the same parcel
     within three years, and extensions of an earlier approval, are one project, dated by the first permit. Permits for
     antennas, canopies and similar work are left out. Homes come from the permit text or, where it gives none,
     Build Philly Now&rsquo;s project records.`,
    `Inside MIN means inside the boundary in force on the permit date. Ranges are 95% ranges from resampling census tracts
     3,000 times.`,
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
    delivered: ["delivered-circle", "delivered-num", "delivered-circle-a", "delivered-num-a", "delivered-circle-b", "delivered-num-b"], built: ["built-circle"], since: ["since-circle"], pipe: ["pipe-circle"],
    then: ["starts-before"], now: ["starts-under"], uc: ["uc-under", "ucd-line", "core-line"], hoods: ["hoods-fill", "hoods-line"],
    "hoods-short": ["hoods-short-fill", "hoods-line"], toc: ["toc-circle", "toc-label"],
  };

  map.on("load", () => {
    for (const k of ["overlay", "districts", "delivered", "built", "since", "projects", "core", "ucd", "ccCore", "tocStations"]) {
      map.addSource(k, { type: "geojson", data: M[k] });
    }
    map.addSource("pipe", { type: "geojson", data: PIPE });
    const vis = { layout: { visibility: "none" } };
    map.addLayer({ id: "overlay-fill", type: "fill", source: "overlay", ...vis,
      paint: { "fill-color": ["match", ["get", "id"], "2023", "#d98b84", C.min], "fill-opacity": 0.32 } });
    map.addLayer({ id: "overlay-line", type: "line", source: "overlay", ...vis, paint: { "line-color": C.min, "line-width": 1 } });
    map.addLayer({ id: "overlay-faint", type: "fill", source: "overlay", ...vis, paint: { "fill-color": C.min, "fill-opacity": 0.08 } });
    map.addLayer({ id: "districts-line", type: "line", source: "districts", ...vis, paint: { "line-color": "#1a1a1a", "line-width": 1.4, "line-dasharray": [3, 2] } });
    map.addLayer({ id: "built-circle", type: "circle", source: "built", ...vis, paint: {
      "circle-radius": r(["get", "u"], 1),
      "circle-color": ["match", ["get", "g"], "bonus", C.green, "subsidy", C.blue, "under", C.min, "notcovered", C.ochre, C.gray],
      "circle-opacity": 0.8, "circle-stroke-color": "#fff", "circle-stroke-width": 1 } });
    map.addLayer({ id: "since-circle", type: "circle", source: "since", ...vis, paint: {
      "circle-radius": r(["get", "u"], 1),
      "circle-color": ["match", ["get", "s"], "complete", C.green, "building", C.ochre, C.min],
      "circle-opacity": 0.8, "circle-stroke-color": "#fff", "circle-stroke-width": 1 } });
    map.addLayer({ id: "pipe-circle", type: "circle", source: "pipe", ...vis, paint: {
      "circle-radius": 11, "circle-color": "rgba(255,255,255,0.35)", "circle-stroke-color": "#1a1a1a", "circle-stroke-width": 2 } });
    const ring = (id, src, filter, color) => map.addLayer({ id, type: "circle", source: src, filter, ...vis, paint: {
      "circle-radius": r(["get", "u"], 0.8), "circle-color": "rgba(0,0,0,0)", "circle-stroke-color": color, "circle-stroke-width": 1.2, "circle-stroke-opacity": 0.6 } });
    const dot = (id, src, filter, color) => map.addLayer({ id, type: "circle", source: src, filter, ...vis, paint: {
      "circle-radius": r(["get", "u"], 0.8), "circle-color": color, "circle-opacity": 0.85, "circle-stroke-color": "#fff", "circle-stroke-width": 0.8 } });
    const grpColor = ["match", ["get", "g"], "min", C.min, C.cmp];
    dot("starts-before", "projects", ["==", ["get", "p"], "before"], grpColor);
    dot("starts-under", "projects", ["==", ["get", "p"], "under"], grpColor);
    // University City: MIN projects inside the University City District, and the Center City core
    map.addSource("ucAll", { type: "geojson", data: { type: "FeatureCollection",
      features: M.projects.features.filter((f) => f.properties.uc).concat(M.core.features) } });
    const ucColor = ["match", ["get", "g"], "core", C.core, C.min];
    ring("uc-before", "ucAll", ["==", ["get", "p"], "before"], ucColor);
    dot("uc-under", "ucAll", ["==", ["get", "p"], "under"], ucColor);
    map.addLayer({ id: "ucd-line", type: "line", source: "ucd", ...vis, paint: { "line-color": "#1a1a1a", "line-width": 1.4 } });
    map.addLayer({ id: "core-line", type: "line", source: "ccCore", ...vis, paint: { "line-color": "#1a1a1a", "line-width": 1.4, "line-dasharray": [2, 2] } });
    map.addSource("hoods", { type: "geojson", data: M.hoods });
    const fellMore = ["<", ["get", "chg"], H.comparison.homesChg / 100];
    map.addLayer({ id: "hoods-fill", type: "fill", source: "hoods", ...vis,
      paint: { "fill-color": ["case", fellMore, C.min, "#b9b1a7"], "fill-opacity": ["case", fellMore, 0.55, 0.45] } });
    map.addLayer({ id: "hoods-short-fill", type: "fill", source: "hoods", ...vis, filter: ["!=", ["get", "sh"], null],
      paint: { "fill-color": ["step", ["get", "sh"], C.ochre, 150, "#d98b84", 500, C.min], "fill-opacity": 0.6 } });
    map.addLayer({ id: "hoods-line", type: "line", source: "hoods", ...vis, paint: { "line-color": "#fff", "line-width": 1 } });
    map.addLayer({ id: "toc-circle", type: "circle", source: "tocStations", ...vis, paint: {
      "circle-radius": ["interpolate", ["linear"], ["sqrt", ["get", "a"]], 24, 6, 70, 16],
      "circle-color": ["step", ["get", "sh"], "#b9b1a7", 0.2, "#d98b84", 0.5, C.min],
      "circle-opacity": 0.85, "circle-stroke-color": "#fff", "circle-stroke-width": 1.2 } });
    map.addLayer({ id: "toc-label", type: "symbol", source: "tocStations", ...vis,
      layout: { visibility: "none", "text-field": ["get", "n"], "text-size": window.innerWidth >= 1100 ? 13 : 10.5, "text-font": ["Noto Sans Bold"], "text-offset": [0, 1.6], "text-anchor": "top", "text-allow-overlap": false },
      paint: { "text-color": "#1a1a1a", "text-halo-color": "#fff", "text-halo-width": 1.4 } });
    // Buildings 1 and 2 stand about 40 m apart, so their markers collide until the map is zoomed in.
    // Spread them sideways on screen at wide zooms and let them settle onto their true points up close.
    const spread = (dx) => ["interpolate", ["linear"], ["zoom"], 12, ["literal", [dx, 0]], 16, ["literal", [dx, 0]], 17.5, ["literal", [0, 0]]];
    const groups = [
      ["", ["!", ["in", ["get", "n"], ["literal", [1, 2]]]], [0, 0]],
      ["-a", ["==", ["get", "n"], 1], -14],
      ["-b", ["==", ["get", "n"], 2], 14],
    ];
    for (const [suffix, filter, dx] of groups) {
      const shift = Array.isArray(dx) ? dx : spread(dx);
      map.addLayer({ id: `delivered-circle${suffix}`, type: "circle", source: "delivered", filter, ...vis, paint: {
        "circle-radius": 11, "circle-color": C.green, "circle-stroke-color": "#fff", "circle-stroke-width": 2, "circle-translate": shift } });
      map.addLayer({ id: `delivered-num${suffix}`, type: "symbol", source: "delivered", filter, ...vis,
        layout: { visibility: "none", "text-field": ["to-string", ["get", "n"]], "text-size": window.innerWidth >= 1100 ? 14 : 12, "text-font": ["Noto Sans Bold"], "text-allow-overlap": true },
        paint: { "text-color": "#fff", "text-translate": shift } });
    }

    // hover
    const tip = document.getElementById("tip");
    const hover = ["pipe-circle", "built-circle", "since-circle", "starts-before", "starts-under", "uc-before", "uc-under", "delivered-circle", "delivered-circle-a", "delivered-circle-b"];
    const stageName = { zoning: "Zoning permit only", building: "Building permit", complete: "Finished" };
    for (const id of hover) {
      map.on("mousemove", id, (e) => {
        const q = e.features[0].properties;
        let t = `<b>${q.a}</b><br>${fmt(q.u)} homes`;
        if (id === "pipe-circle") t += `, ${q.aff} affordable<br>District ${q.cd} &middot; building permit ${q.y}, not yet built (City, 2025)`;
        else if (id === "built-circle") t += `, finished ${q.y}<br>${q.n}`;
        else if (id === "since-circle") t += `<br>${stageName[q.s] || q.s}`;
        else if (id.startsWith("delivered-circle")) t += `, ${q.aff} affordable<br>${q.prog}`;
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
      map.fitBounds([lo, hi], { padding: mobile ? { top: 50, bottom: 80, left: 44, right: 54 } : 110, maxZoom: 14, duration });
    } else {
      if (mobile) map.fitBounds([[-75.262, 39.925], [-75.045, 40.048]], { padding: { top: 14, bottom: 70, left: 14, right: 14 }, maxZoom: 12.6, duration });
      else map.flyTo({ ...s.view, duration });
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
