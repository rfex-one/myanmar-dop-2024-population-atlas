export interface ReportUnitSummary {
  level: 'National' | 'State / Region' | 'District' | 'Township' | 'Ward / Village Tract';
  title: string;
  subtitle: string;
  pcode: string;
  pop2024: number;
  urbanPop: number;
  ruralPop: number;
  areaKm2: number;
  densityKm2: number;
  bldg2024: number;
  subUnitsCount: number;
  confidenceNote: string;
  topChildren: Array<{ name: string; code: string; pop: number; density: number; tag: string }>;
}

export function buildExecutivePdfHtml(unit: ReportUnitSummary): string {
  const urbanPct = unit.pop2024 > 0 ? ((unit.urbanPop / unit.pop2024) * 100).toFixed(1) : '0.0';
  const estHouseholds = Math.round(unit.pop2024 / 4.4);
  const estWaterM3Day = Math.round((unit.pop2024 * 40) / 1000);
  const maxPop = Math.max(...unit.topChildren.map((c) => c.pop), 1);

  const barsHtml = unit.topChildren
    .slice(0, 12)
    .map(
      (c) => `
      <tr>
        <td style="padding:5px 6px;border-bottom:1px solid #e2e8f0;font-weight:600">${c.name}</td>
        <td style="padding:5px 6px;border-bottom:1px solid #e2e8f0;font-family:monospace;color:#475569">${c.code}</td>
        <td style="padding:5px 6px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700">${Math.round(c.pop).toLocaleString()}</td>
        <td style="padding:5px 6px;border-bottom:1px solid #e2e8f0;text-align:right">${c.density.toLocaleString()}/km²</td>
        <td style="padding:5px 6px;border-bottom:1px solid #e2e8f0;width:130px">
          <div style="background:#e2e8f0;height:8px;border-radius:4px;overflow:hidden">
            <div style="background:#0f4cd6;height:100%;width:${Math.max(4, Math.round((c.pop / maxPop) * 100))}%"></div>
          </div>
        </td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Myanmar Census 2024 Fact Sheet — ${unit.title}</title>
<style>
  @page { size: A4 portrait; margin: 14mm; }
  body { font-family: Inter, system-ui, sans-serif; color: #0f172a; margin: 0; padding: 18px; line-height: 1.4; }
  .hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f4cd6; padding-bottom: 10px; margin-bottom: 14px; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px; background: #f8fafc; }
  .kpi small { display: block; font-size: 10px; text-transform: uppercase; color: #475569; font-weight: 700; }
  .kpi strong { font-size: 16px; color: #0f172a; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 8px; }
  th { text-align: left; padding: 6px; background: #eff6ff; border-bottom: 1px solid #93c5fd; font-size: 10.5px; }
  .foot { margin-top: 16px; padding-top: 8px; border-top: 1px solid #cbd5e1; font-size: 10px; color: #475569; }
</style>
</head>
<body>
  <div class="hdr">
    <div>
      <div style="font-size:10.5px;font-weight:700;color:#0f4cd6;text-transform:uppercase">Myanmar Census 2024 Official Demographic Fact Sheet (${unit.level})</div>
      <h1 style="margin:3px 0;font-size:21px">${unit.title}</h1>
      <div style="font-size:12px;color:#475569">${unit.subtitle} · PCode: <code>${unit.pcode}</code></div>
    </div>
    <div style="text-align:right;font-size:10.5px;color:#475569">
      <div><strong>RFeX GeoMaps Open Atlas</strong></div>
      <div>CC BY 4.0 Public Fact Sheet</div>
      <div>Calibrated to DOP 2024 (51,316,756)</div>
    </div>
  </div>
  <div class="kpis">
    <div class="kpi"><small>DOP 2024 Population</small><strong>${Math.round(unit.pop2024).toLocaleString()}</strong></div>
    <div class="kpi"><small>Density / Area</small><strong>${unit.densityKm2.toLocaleString()} /km²</strong><div style="font-size:10px;color:#64748b">${unit.areaKm2.toLocaleString()} km²</div></div>
    <div class="kpi"><small>Urban / Rural</small><strong>${urbanPct}% Urban</strong><div style="font-size:10px;color:#64748b">${Math.round(unit.ruralPop).toLocaleString()} Rural</div></div>
    <div class="kpi"><small>Est. Households &amp; Bldgs</small><strong>${estHouseholds.toLocaleString()} HH</strong><div style="font-size:10px;color:#64748b">${unit.bldg2024.toLocaleString()} Bldgs · ${estWaterM3Day.toLocaleString()} m³/d</div></div>
  </div>
  <div style="font-size:11px;padding:8px 10px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:6px;margin-bottom:12px">
    <strong>Calibration &amp; Transparency:</strong> ${unit.confidenceNote}
  </div>
  <h2 style="font-size:13px;margin:0 0 4px 0">Top Sub-Units Breakdown (${unit.subUnitsCount.toLocaleString()} total)</h2>
  <table>
    <thead><tr><th>Administrative Unit</th><th>PCode</th><th style="text-align:right">DOP 2024 Pop</th><th style="text-align:right">Density</th><th>Relative Share</th></tr></thead>
    <tbody>${barsHtml}</tbody>
  </table>
  <div class="foot">
    <strong>Attribution (CC BY 4.0):</strong> Official 2024 Census figures anchored to Department of Population (dop.gov.mm, 51,316,756 nationwide total). Administrative boundaries from MIMU PCodes. Prepared via RFeX GeoMaps Interactive Population Atlas. Raw 14,204-ward GIS &amp; 10m/20m rasters available free on verified NGO / Government / Academic request (CC BY-NC 4.0).
  </div>
</body>
</html>`;
}

export function buildPresentationSlidesHtml(unit: ReportUnitSummary): string {
  const urbanPct = unit.pop2024 > 0 ? ((unit.urbanPop / unit.pop2024) * 100).toFixed(1) : '0.0';
  const estHh = Math.round(unit.pop2024 / 4.4);
  const estMicrogridKwp = Math.round((estHh * 1.4) / 4.0);
  const estWaterM3 = Math.round((unit.pop2024 * 40) / 1000);
  const topRows = unit.topChildren
    .slice(0, 8)
    .map(
      (c, idx) =>
        `<tr><td>${idx + 1}. ${c.name}</td><td>${c.code}</td><td style="text-align:right;font-weight:700">${Math.round(c.pop).toLocaleString()}</td><td style="text-align:right">${c.density.toLocaleString()} /km²</td></tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>16:9 Executive Slides — ${unit.title} (DOP 2024)</title>
<style>
  @page { size: 297mm 167mm; margin: 0; }
  body { margin: 0; font-family: Inter, system-ui, sans-serif; background: #0f172a; color: #fff; }
  .slide { width: 100vw; min-height: 100vh; box-sizing: border-box; padding: 42px 56px; display: flex; flex-direction: column; justify-content: space-between; page-break-after: always; background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0f766e 100%); }
  .slide.light { background: #f8fafc; color: #0f172a; }
  .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
  .box { background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.22); border-radius: 12px; padding: 20px; }
  .light .box { background: #fff; border: 1px solid #cbd5e1; color: #0f172a; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { padding: 10px 12px; border-bottom: 1px solid #cbd5e1; text-align: left; }
  th { background: #e2e8f0; color: #0f172a; }
</style>
</head>
<body>
  <section class="slide">
    <div style="font-size:13px;font-weight:700;letter-spacing:0.08em;color:#7dd3fc">MYANMAR CENSUS 2024 EXECUTIVE BRIEFING · ${unit.level.toUpperCase()}</div>
    <div>
      <h1 style="font-size:48px;margin:0 0 10px 0">${unit.title}</h1>
      <p style="font-size:20px;color:#cbd5e1;margin:0 0 28px 0">${unit.subtitle} · PCode ${unit.pcode}</p>
      <div class="grid3">
        <div class="box"><div style="font-size:12px;opacity:0.8">DOP 2024 POPULATION</div><div style="font-size:34px;font-weight:800;margin-top:6px">${Math.round(unit.pop2024).toLocaleString()}</div></div>
        <div class="box"><div style="font-size:12px;opacity:0.8">DENSITY / AREA</div><div style="font-size:34px;font-weight:800;margin-top:6px">${unit.densityKm2.toLocaleString()} /km²</div><div style="font-size:13px;opacity:0.85">${unit.areaKm2.toLocaleString()} km²</div></div>
        <div class="box"><div style="font-size:12px;opacity:0.8">URBANIZATION</div><div style="font-size:34px;font-weight:800;margin-top:6px">${urbanPct}% Urban</div><div style="font-size:13px;opacity:0.85">${unit.subUnitsCount.toLocaleString()} Admin Units</div></div>
      </div>
    </div>
    <div style="font-size:12px;opacity:0.85">Source: Department of Population (dop.gov.mm) 2024 Census · MIMU PCodes · RFeX GeoMaps Open Atlas (CC BY 4.0)</div>
  </section>
  <section class="slide light">
    <div style="font-size:13px;font-weight:700;color:#0f4cd6">SLIDE 2 · SUB-UNIT POPULATION RANKING</div>
    <div>
      <h2 style="font-size:30px;margin:0 0 14px 0">Top Administrative Units — ${unit.title}</h2>
      <table><thead><tr><th>Rank &amp; Unit</th><th>PCode</th><th style="text-align:right">DOP 2024 Pop</th><th style="text-align:right">Density</th></tr></thead><tbody>${topRows}</tbody></table>
    </div>
    <div style="font-size:12px;color:#475569">${unit.confidenceNote}</div>
  </section>
  <section class="slide light">
    <div style="font-size:13px;font-weight:700;color:#0d9488">SLIDE 3 · TELECOM, CLEAN ENERGY &amp; HUMANITARIAN SIZING</div>
    <div>
      <h2 style="font-size:30px;margin:0 0 18px 0">Infrastructure Planning Baseline — ${unit.title}</h2>
      <div class="grid3">
        <div class="box"><div style="font-size:12px;color:#64748b">EST. HOUSEHOLDS (4.4/HH)</div><div style="font-size:30px;font-weight:800;color:#0f4cd6;margin-top:6px">${estHh.toLocaleString()}</div><div style="font-size:13px;color:#475569;margin-top:4px">${unit.bldg2024.toLocaleString()} mapped buildings</div></div>
        <div class="box"><div style="font-size:12px;color:#64748b">INDICATIVE VILLAGE SOLAR</div><div style="font-size:30px;font-weight:800;color:#0d9488;margin-top:6px">${estMicrogridKwp.toLocaleString()} kWp</div><div style="font-size:13px;color:#475569;margin-top:4px">DC/AC Grid-Forming Microgrid baseline</div></div>
        <div class="box"><div style="font-size:12px;color:#64748b">DAILY POTABLE WATER NEED</div><div style="font-size:30px;font-weight:800;color:#0284c7;margin-top:6px">${estWaterM3.toLocaleString()} m³/d</div><div style="font-size:13px;color:#475569;margin-top:4px">40 L/person/day · Solar Water Pumping</div></div>
      </div>
    </div>
    <div style="font-size:12px;color:#475569">Institutional NGO / UN / Government Raw Ward GIS Pack (CC BY-NC 4.0) available free on verified request at rfgeomaps.com/population-maps.html</div>
  </section>
</body>
</html>`;
}
