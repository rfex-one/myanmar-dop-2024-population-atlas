import React, { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Protocol } from 'pmtiles';
import {
  buildExecutivePdfHtml,
  buildPresentationSlidesHtml,
  type ReportUnitSummary
} from './exportReports';

interface StateRow {
  st_pcode: string;
  state: string;
  pop_2024: number;
  urban_pop: number;
  rural_pop: number;
  urban_pct: number;
  area_km2: number;
  density_km2: number;
  bldg_2024: number;
  townships_count: number;
  wards_count: number;
  enum_pct: number;
  lat: number;
  lon: number;
  bbox: [number, number, number, number];
}

interface DistrictRow {
  iso_code: string;
  state_region: string;
  st_pcode: string;
  district: string;
  capital: string;
  area_km2: number;
  pop_2024: number;
  density_km2: number;
}

interface TownshipRow {
  ts_pcode: string;
  st_pcode: string;
  state: string;
  district: string;
  township: string;
  pop_2024: number;
  urban_pop: number;
  rural_pop: number;
  urban_pct: number;
  area_km2: number;
  density_km2: number;
  bldg_2024: number;
  wards_count: number;
  enum_pct: number;
  lat: number;
  lon: number;
  bbox: [number, number, number, number];
}

interface WardRow {
  id: string;
  n: string;
  ts: string;
  tn: string;
  dt: string;
  u: boolean;
  a: number;
  p: number;
  d: number;
  b: number;
  c: string;
  lat: number;
  lon: number;
  bb: [number, number, number, number];
}

interface AtlasSummary {
  national_totals: {
    pop_2024: number;
    urban_pop: number;
    rural_pop: number;
    states_count: number;
    districts_count: number;
    townships_count: number;
    wards_count: number;
    bldg_2024: number;
    area_km2: number;
  };
  states: StateRow[];
  districts: DistrictRow[];
  townships: TownshipRow[];
}

export function App(): React.ReactElement {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  const [summary, setSummary] = useState<AtlasSummary | null>(null);
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedTownship, setSelectedTownship] = useState<string>('');
  const [selectedWardId, setSelectedWardId] = useState<string>('');
  const [stateWards, setStateWards] = useState<WardRow[]>([]);
  const [loadingWards, setLoadingWards] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [basemap, setBasemap] = useState<'osm' | 'esri_sat' | 'opentopo'>('osm');
  const [showPopLayer, setShowPopLayer] = useState(true);
  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [ngoModalOpen, setNgoModalOpen] = useState(false);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [snapshotNotice, setSnapshotNotice] = useState<string>('');

  useEffect(() => {
    fetch('./data/summary_index.json')
      .then((r) => r.json())
      .then((d: AtlasSummary) => setSummary(d))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!selectedState) {
      setStateWards([]);
      setSelectedTownship('');
      setSelectedWardId('');
      return;
    }
    setLoadingWards(true);
    fetch(`./data/wards_by_state/${selectedState}.json`)
      .then((r) => r.json())
      .then((d: { wards: WardRow[] }) => setStateWards(d.wards || []))
      .catch(() => setStateWards([]))
      .finally(() => setLoadingWards(false));
  }, [selectedState]);

  const filteredTownships = useMemo(() => {
    if (!summary) return [];
    return summary.townships.filter((t) => (!selectedState || t.st_pcode === selectedState));
  }, [summary, selectedState]);

  const filteredWards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stateWards.filter((w) => {
      if (selectedTownship && w.ts !== selectedTownship) return false;
      if (q && !w.n.toLowerCase().includes(q) && !w.tn.toLowerCase().includes(q) && !w.id.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [stateWards, selectedTownship, searchQuery]);

  const activeUnit = useMemo<ReportUnitSummary | null>(() => {
    if (!summary) return null;
    if (selectedWardId) {
      const w = stateWards.find((x) => x.id === selectedWardId);
      const st = summary.states.find((x) => x.st_pcode === selectedState);
      if (w) {
        return {
          level: 'Ward / Village Tract',
          title: w.n,
          subtitle: `${w.tn} Township · ${w.dt} District · ${st?.state || selectedState}`,
          pcode: w.id,
          pop2024: w.p,
          urbanPop: w.u ? w.p : 0,
          ruralPop: w.u ? 0 : w.p,
          areaKm2: w.a,
          densityKm2: w.d,
          bldg2024: w.b,
          subUnitsCount: 1,
          confidenceNote: `${w.c} — Ward-level calibrated to official DOP 2024 Census (51,316,756).`,
          topChildren: [{ name: w.n, code: w.id, pop: w.p, density: w.d, tag: w.u ? 'Urban Ward' : 'Village Tract' }]
        };
      }
    }
    if (selectedTownship) {
      const ts = summary.townships.find((x) => x.ts_pcode === selectedTownship);
      if (ts) {
        const wList = stateWards.filter((w) => w.ts === ts.ts_pcode).sort((a, b) => b.p - a.p);
        return {
          level: 'Township',
          title: `${ts.township} Township`,
          subtitle: `${ts.district} District · ${ts.state}`,
          pcode: ts.ts_pcode,
          pop2024: ts.pop_2024,
          urbanPop: ts.urban_pop,
          ruralPop: ts.rural_pop,
          areaKm2: ts.area_km2,
          densityKm2: ts.density_km2,
          bldg2024: ts.bldg_2024,
          subUnitsCount: ts.wards_count,
          confidenceNote: `${ts.enum_pct}% DOP 2024 Official / Reconciled · Exact township-to-ward DOP 2024 calibration.`,
          topChildren: wList.slice(0, 15).map((w) => ({
            name: w.n,
            code: w.id,
            pop: w.p,
            density: w.d,
            tag: w.u ? 'Urban' : 'Rural'
          }))
        };
      }
    }
    if (selectedState) {
      const st = summary.states.find((x) => x.st_pcode === selectedState);
      if (st) {
        const tList = summary.townships.filter((t) => t.st_pcode === st.st_pcode).sort((a, b) => b.pop_2024 - a.pop_2024);
        return {
          level: 'State / Region',
          title: st.state,
          subtitle: 'Republic of the Union of Myanmar',
          pcode: st.st_pcode,
          pop2024: st.pop_2024,
          urbanPop: st.urban_pop,
          ruralPop: st.rural_pop,
          areaKm2: st.area_km2,
          densityKm2: st.density_km2,
          bldg2024: st.bldg_2024,
          subUnitsCount: st.townships_count,
          confidenceNote: `${st.enum_pct}% DOP 2024 Official / Reconciled across ${st.wards_count.toLocaleString()} Wards & Village Tracts.`,
          topChildren: tList.slice(0, 15).map((t) => ({
            name: t.township,
            code: t.ts_pcode,
            pop: t.pop_2024,
            density: t.density_km2,
            tag: `${t.urban_pct}% Urb`
          }))
        };
      }
    }
    const nt = summary.national_totals;
    return {
      level: 'National',
      title: 'Myanmar Nationwide',
      subtitle: '15 States/Regions · 126 Districts · 331 Townships · 14,204 Wards',
      pcode: 'MMR',
      pop2024: nt.pop_2024,
      urbanPop: nt.urban_pop,
      ruralPop: nt.rural_pop,
      areaKm2: nt.area_km2,
      densityKm2: Number((nt.pop_2024 / Math.max(nt.area_km2, 1)).toFixed(1)),
      bldg2024: nt.bldg_2024,
      subUnitsCount: nt.states_count,
      confidenceNote: 'Exact National-to-Ward DOP 2024 reconciliation (51,316,756 official total).',
      topChildren: summary.states.map((s) => ({
        name: s.state,
        code: s.st_pcode,
        pop: s.pop_2024,
        density: s.density_km2,
        tag: `${s.wards_count.toLocaleString()} wards`
      }))
    };
  }, [summary, selectedState, selectedTownship, selectedWardId, stateWards]);

  // Initialize MapLibre + PMTiles
  useEffect(() => {
    const protocol = new Protocol();
    maplibregl.addProtocol('pmtiles', protocol.tile);
    return () => {
      maplibregl.removeProtocol('pmtiles');
    };
  }, []);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256 },
          esriSat: {
            type: 'raster',
            tiles: [
              (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_TILE_SERVER_URL
                ? `${(import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_TILE_SERVER_URL?.replace(/\/+$/, '')}/tiles/basemap/sat/{z}/{x}/{y}.jpg`
                : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
            ],
            tileSize: 256,
            maxzoom: 16
          },
          openTopo: { type: 'raster', tiles: ['https://tile.opentopomap.org/{z}/{x}/{y}.png'], tileSize: 256 },
          pop10m: { type: 'raster', url: 'pmtiles://./data/myanmar_nationwide_10m_pop2026.pmtiles', tileSize: 256 }
        },
        layers: [
          { id: 'osm-base', type: 'raster', source: 'osm', paint: { 'raster-opacity': 1 } },
          { id: 'esri-base', type: 'raster', source: 'esriSat', paint: { 'raster-opacity': 0 } },
          { id: 'topo-base', type: 'raster', source: 'openTopo', paint: { 'raster-opacity': 0 } },
          { id: 'pop-density', type: 'raster', source: 'pop10m', paint: { 'raster-opacity': 0.72 } }
        ]
      },
      center: [96.15, 19.8],
      zoom: 5.2,
      attributionControl: false,
      canvasContextAttributes: { preserveDrawingBuffer: true }
    });
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), 'top-right');
    map.on('load', () => {
      map.addSource('unit-points', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({
        id: 'unit-circles',
        type: 'circle',
        source: 'unit-points',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['get', 'pop'], 1000, 4, 100000, 8, 2000000, 14],
          'circle-color': '#0f4cd6',
          'circle-opacity': 0.65,
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 1.5
        }
      });
    });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.getLayer('osm-base')) return;
    map.setPaintProperty('osm-base', 'raster-opacity', basemap === 'osm' ? 1 : 0);
    map.setPaintProperty('esri-base', 'raster-opacity', basemap === 'esri_sat' ? 1 : 0);
    map.setPaintProperty('topo-base', 'raster-opacity', basemap === 'opentopo' ? 1 : 0);
    map.setPaintProperty('pop-density', 'raster-opacity', showPopLayer ? 0.72 : 0);
  }, [basemap, showPopLayer]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !summary) return;
    const feats: GeoJSON.Feature[] = [];
    if (selectedTownship && filteredWards.length > 0) {
      for (const w of filteredWards.slice(0, 300)) {
        feats.push({
          type: 'Feature',
          properties: { name: w.n, pop: w.p },
          geometry: { type: 'Point', coordinates: [w.lon, w.lat] }
        });
      }
    } else if (selectedState) {
      for (const t of filteredTownships) {
        feats.push({
          type: 'Feature',
          properties: { name: t.township, pop: t.pop_2024 },
          geometry: { type: 'Point', coordinates: [t.lon, t.lat] }
        });
      }
    } else {
      for (const st of summary.states) {
        feats.push({
          type: 'Feature',
          properties: { name: st.state, pop: st.pop_2024 },
          geometry: { type: 'Point', coordinates: [st.lon, st.lat] }
        });
      }
    }
    const src = map.getSource('unit-points') as maplibregl.GeoJSONSource | undefined;
    if (src) src.setData({ type: 'FeatureCollection', features: feats });
  }, [summary, selectedState, selectedTownship, filteredTownships, filteredWards]);

  const flyToBbox = (bb: [number, number, number, number]) => {
    const map = mapRef.current;
    if (!map) return;
    map.fitBounds([[bb[0], bb[1]], [bb[2], bb[3]]], { padding: 48, duration: 500, maxZoom: 14 });
  };

  const handleOpenPdfPrint = () => {
    if (!activeUnit) return;
    const html = buildExecutivePdfHtml(activeUnit);
    const win = window.open('', '_blank', 'width=960,height=1100');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      setTimeout(() => win.print(), 250);
    } else {
      downloadHtml(html, `myanmar_dop2024_${activeUnit.pcode.toLowerCase()}_report.html`);
    }
  };

  const downloadHtml = (html: string, filename: string) => {
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSlides = () => {
    if (!activeUnit) return;
    downloadHtml(
      buildPresentationSlidesHtml(activeUnit),
      `myanmar_dop2024_${activeUnit.pcode.toLowerCase()}_slides_16x9.html`
    );
  };

  const handlePrintSlidesPdf = () => {
    if (!activeUnit) return;
    const html = buildPresentationSlidesHtml(activeUnit);
    const win = window.open('', '_blank', 'width=1200,height=720');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      setTimeout(() => win.print(), 250);
    }
  };

  const handleDownloadSnapshotPng = () => {
    const map = mapRef.current;
    if (!map || !activeUnit) return;
    try {
      const srcCanvas = map.getCanvas();
      const out = document.createElement('canvas');
      const headerH = 54;
      const footerH = 44;
      out.width = srcCanvas.width;
      out.height = srcCanvas.height + headerH + footerH;
      const ctx = out.getContext('2d');
      if (!ctx) return;

      // Top Executive Banner
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, out.width, headerH);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px Inter, system-ui, sans-serif';
      ctx.fillText(`Myanmar Census 2024 (DOP 51,316,756) — ${activeUnit.title}`, 16, 24);
      ctx.fillStyle = '#93c5fd';
      ctx.font = '12px Inter, system-ui, sans-serif';
      ctx.fillText(
        `DOP 2024 Pop: ${Math.round(activeUnit.pop2024).toLocaleString()} · Density: ${activeUnit.densityKm2.toLocaleString()}/km² · 10m View-Only Layer Snapshot (Non-Commercial)`,
        16,
        44
      );

      // Live Map Viewport
      ctx.drawImage(srcCanvas, 0, headerH);

      // Bottom Attribution & Commercial Upgrade Bar
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, headerH + srcCanvas.height, out.width, footerH);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px Inter, system-ui, sans-serif';
      ctx.fillText(
        'Non-Commercial Snapshot (CC BY-NC 4.0) · Source: DOP (dop.gov.mm) · MIMU PCodes · View-Only Basemap (© OSM / Esri)',
        16,
        headerH + srcCanvas.height + 17
      );
      ctx.fillStyle = '#0f4cd6';
      ctx.font = '11px Inter, system-ui, sans-serif';
      ctx.fillText(
        'Commercial 10m / 5m (60 Cities) / 2m / 1m Building-Level Population & 3D RF GIS: rfgeomaps.com/population-maps.html',
        16,
        headerH + srcCanvas.height + 34
      );

      const dataUrl = out.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `myanmar_dop2024_${activeUnit.pcode.toLowerCase()}_10m_snapshot.png`;
      a.click();
      setSnapshotNotice(`Exported branded 10 m non-commercial map snapshot (${activeUnit.title}).`);
    } catch {
      setSnapshotNotice('Switch basemap to OSM or click PDF Sheet if browser blocks cross-origin satellite pixels.');
    }
  };

  return (
    <div className="atlas-shell">
      <header className="topbar">
        <div className="brand">
          <div className="badge">POP</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>Myanmar Census 2024 Interactive Population Atlas</div>
            <div style={{ fontSize: 11.5, color: '#475569' }}>
              Exact DOP (dop.gov.mm) Calibration · 51,316,756 Total · 15 States · 126 Districts · 331 Townships · 14,204 Wards
            </div>
          </div>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={handleOpenPdfPrint}>
            PDF Sheet
          </button>
          <button type="button" className="btn btn-teal" onClick={() => { setSlideIdx(0); setSlideModalOpen(true); }}>
            16:9 Slides
          </button>
          <button type="button" className="btn" onClick={handleDownloadSnapshotPng}>
            10m Snapshot (.png)
          </button>
          <a className="btn" href="./data/myanmar_dop2024_townships_summary.csv" download>
            CSV (NC)
          </a>
          <button type="button" className="btn" onClick={() => setNgoModalOpen(true)}>
            20m/15m NGO &amp; 10m/1m Pro
          </button>
          <div className="creator-wrap">
            <button
              type="button"
              className="btn btn-coffee"
              onClick={() => setCreatorOpen((v) => !v)}
              aria-expanded={creatorOpen}
            >
              Support · @sithuhein
            </button>
            {creatorOpen && (
              <div className="creator-pop">
                <div style={{ fontWeight: 800, fontSize: 13, color: '#0f172a' }}>Sithu Hein (@sithuhein)</div>
                <div style={{ fontSize: 11, color: '#475569', marginTop: 2, lineHeight: 1.4 }}>
                  Built free as an open public good for Myanmar citizens, engineers &amp; researchers.
                </div>
                <a
                  className="creator-link"
                  style={{ background: '#fffbeb', borderColor: '#fde68a', color: '#92400e' }}
                  href="https://buymeacoffee.com/sithuhein_rfex"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>Buy Me a Coffee</span>
                  <span>@sithuhein_rfex ↗</span>
                </a>
                <a
                  className="creator-link"
                  href="https://www.linkedin.com/in/sithu-hein-0917099b/"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>Follow on LinkedIn</span>
                  <span>Sithu Hein ↗</span>
                </a>
                <a
                  className="creator-link"
                  href="https://github.com/rfex-one"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>Follow on GitHub</span>
                  <span>@rfex-one ↗</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="main-grid">
        <aside className="sidebar">
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h3 style={{ margin: 0 }}>Drill-Down Selector</h3>
              <span className="tier-pill">DOP 2024 Exact</span>
            </div>
            <div className="select-row">
              <div className="field">
                <label htmlFor="st-sel">State / Region (15)</label>
                <select
                  id="st-sel"
                  value={selectedState}
                  onChange={(e) => {
                    const code = e.target.value;
                    setSelectedState(code);
                    setSelectedTownship('');
                    setSelectedWardId('');
                    const st = summary?.states.find((x) => x.st_pcode === code);
                    if (st) flyToBbox(st.bbox);
                    else mapRef.current?.flyTo({ center: [96.15, 19.8], zoom: 5.2 });
                  }}
                >
                  <option value="">All Myanmar Nationwide (51,316,756)</option>
                  {summary?.states.map((st) => (
                    <option key={st.st_pcode} value={st.st_pcode}>
                      {st.state} — {st.pop_2024.toLocaleString()} ({st.wards_count.toLocaleString()} wards)
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="ts-sel">Township ({filteredTownships.length})</label>
                <select
                  id="ts-sel"
                  value={selectedTownship}
                  disabled={!selectedState}
                  onChange={(e) => {
                    const code = e.target.value;
                    setSelectedTownship(code);
                    setSelectedWardId('');
                    const ts = filteredTownships.find((x) => x.ts_pcode === code);
                    if (ts) flyToBbox(ts.bbox);
                  }}
                >
                  <option value="">All Townships in Selected State/Region</option>
                  {filteredTownships.map((t) => (
                    <option key={t.ts_pcode} value={t.ts_pcode}>
                      {t.township} ({t.district}) — {t.pop_2024.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              {selectedState && (
                <div className="field">
                  <label htmlFor="w-search">Filter Wards / Village Tracts ({filteredWards.length.toLocaleString()})</label>
                  <input
                    id="w-search"
                    type="text"
                    placeholder="Search ward or village tract name / PCode..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          {activeUnit && (
            <div className="card">
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#0f4cd6', textTransform: 'uppercase' }}>
                {activeUnit.level} · {activeUnit.pcode}
              </div>
              <h3 style={{ fontSize: 16, marginTop: 2, marginBottom: 4 }}>{activeUnit.title}</h3>
              <div style={{ fontSize: 11, color: '#475569', marginBottom: 10 }}>{activeUnit.subtitle}</div>
              <div className="kpi-grid">
                <div className="kpi">
                  <div className="kpi-lbl">DOP 2024 Population</div>
                  <div className="kpi-val">{Math.round(activeUnit.pop2024).toLocaleString()}</div>
                </div>
                <div className="kpi">
                  <div className="kpi-lbl">Density (/km²)</div>
                  <div className="kpi-val">{activeUnit.densityKm2.toLocaleString()}</div>
                </div>
                <div className="kpi">
                  <div className="kpi-lbl">Urban Share</div>
                  <div className="kpi-val">
                    {activeUnit.pop2024 > 0 ? ((activeUnit.urbanPop / activeUnit.pop2024) * 100).toFixed(1) : '0.0'}%
                  </div>
                </div>
                <div className="kpi">
                  <div className="kpi-lbl">Buildings / Est. HH</div>
                  <div className="kpi-val">{Math.round(activeUnit.pop2024 / 4.4).toLocaleString()} HH</div>
                </div>
              </div>
              <div style={{ marginTop: 8, fontSize: 11, color: '#0f766e', background: '#f0fdf4', padding: '6px 8px', borderRadius: 6, border: '1px solid #bbf7d0' }}>
                {activeUnit.confidenceNote}
              </div>
            </div>
          )}

          <div className="card">
            <h3>
              {selectedState
                ? loadingWards
                  ? 'Loading Wards...'
                  : `Wards & Village Tracts (${filteredWards.length.toLocaleString()})`
                : '15 States & Regions (Click to Drill Down)'}
            </h3>
            <div className="list-scroll">
              {!selectedState
                ? summary?.states.map((st) => (
                    <button
                      key={st.st_pcode}
                      type="button"
                      className="row-item"
                      onClick={() => {
                        setSelectedState(st.st_pcode);
                        flyToBbox(st.bbox);
                      }}
                    >
                      <span>
                        <strong>{st.state}</strong>
                        <span style={{ display: 'block', fontSize: 10, color: '#64748b' }}>
                          {st.townships_count} townships · {st.wards_count.toLocaleString()} wards
                        </span>
                      </span>
                      <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                        <strong>{st.pop_2024.toLocaleString()}</strong>
                        <span style={{ display: 'block', fontSize: 10, color: '#64748b' }}>{st.density_km2}/km²</span>
                      </span>
                    </button>
                  ))
                : filteredWards.slice(0, 120).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      className={selectedWardId === w.id ? 'row-item active' : 'row-item'}
                      onClick={() => {
                        setSelectedWardId(w.id);
                        flyToBbox(w.bb);
                      }}
                    >
                      <span>
                        <strong>{w.n}</strong>
                        <span style={{ display: 'block', fontSize: 10, color: '#64748b' }}>
                          {w.tn} · {w.u ? 'Urban' : 'Rural'} · {w.c}
                        </span>
                      </span>
                      <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                        <strong>{Math.round(w.p).toLocaleString()}</strong>
                        <span style={{ display: 'block', fontSize: 10, color: '#64748b' }}>{w.d}/km²</span>
                      </span>
                    </button>
                  ))}
            </div>
          </div>

          <div className="card" style={{ fontSize: 11, color: '#475569', lineHeight: 1.45 }}>
            <strong>3-Tier Population Licensing &amp; Resolution Policy</strong><br />
            • <strong>Public Non-Commercial (CC BY-NC 4.0):</strong> Browse-only 10 m layer, Branded 10 m Map Snapshots (.png), A4 PDF Fact Sheets, 16:9 Slides &amp; Township CSV.<br />
            • <strong>NGO / Gov / Academic Request (CC BY-NC 4.0):</strong> Free <strong>20 m (2026) &amp; 15 m (2027)</strong> reference rasters &amp; ward summary packs on verified request.<br />
            • <strong>Commercial Telecom &amp; Enterprise:</strong> Licensed <strong>10 m, 5 m (60 cities), 2 m &amp; 1 m</strong> rasters integrated with <strong>11.95M building footprints</strong> &amp; vertical floors via <a href="https://rfgeomaps.com/population-maps.html" target="_blank" rel="noreferrer" style={{ color: '#0f4cd6', fontWeight: 700 }}>RFGeoMaps</a>.
          </div>
        </aside>

        <section className="map-stage">
          <div style={{ display: 'flex', gap: 6, padding: '8px 12px', background: '#fff', borderBottom: '1px solid #e2e8f0', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>View-Only Basemap:</span>
            <button type="button" className={basemap === 'osm' ? 'btn btn-primary' : 'btn'} onClick={() => setBasemap('osm')}>OSM</button>
            <button type="button" className={basemap === 'esri_sat' ? 'btn btn-primary' : 'btn'} onClick={() => setBasemap('esri_sat')}>Esri Satellite</button>
            <button type="button" className={basemap === 'opentopo' ? 'btn btn-primary' : 'btn'} onClick={() => setBasemap('opentopo')}>OpenTopo</button>
            {snapshotNotice && <span style={{ fontSize: 11, color: '#0f766e', fontWeight: 600 }}>{snapshotNotice}</span>}
            <label style={{ marginLeft: 'auto', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={showPopLayer} onChange={(e) => setShowPopLayer(e.target.checked)} />
              10 m Browse-Only Density Preview (Commercial Raw GIS)
            </label>
          </div>
          <div ref={mapContainerRef} className="map-canvas" />
          <div className="map-legend">
            <strong>DOP 2024 Calibrated Density (10 m Browse-Only Layer)</strong>
            <div style={{ marginTop: 4, color: '#475569' }}>
              Source: Department of Population (dop.gov.mm) · MIMU PCodes · RFeX GeoMaps. Building-level 10 m / 5 m / 2 m / 1 m raw GIS is Commercial Enterprise; public exports limited to non-commercial PDF, CSV, Slides &amp; Snapshots.
            </div>
          </div>
        </section>
      </div>

      {slideModalOpen && activeUnit && (
        <div className="modal-backdrop" onClick={() => setSlideModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong>16:9 Executive Presentation Deck — {activeUnit.title}</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn" onClick={handleDownloadSlides}>Download Standalone Slides (.html)</button>
                <button type="button" className="btn btn-primary" onClick={handlePrintSlidesPdf}>Print / Save 16:9 PDF</button>
                <button type="button" className="btn" onClick={() => setSlideModalOpen(false)}>Close</button>
              </div>
            </div>
            <div className="slide-frame">
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#7dd3fc' }}>
                SLIDE {slideIdx + 1} OF 3 · MYANMAR CENSUS 2024 ({activeUnit.level.toUpperCase()})
              </div>
              {slideIdx === 0 && (
                <div>
                  <h2 style={{ fontSize: 32, margin: '0 0 6px 0' }}>{activeUnit.title}</h2>
                  <p style={{ margin: '0 0 18px 0', color: '#cbd5e1' }}>{activeUnit.subtitle} · {activeUnit.pcode}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                    <div style={{ background: 'rgba(255,255,255,0.12)', padding: 14, borderRadius: 8 }}>
                      <div style={{ fontSize: 10.5, opacity: 0.8 }}>DOP 2024 POPULATION</div>
                      <div style={{ fontSize: 24, fontWeight: 800 }}>{Math.round(activeUnit.pop2024).toLocaleString()}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.12)', padding: 14, borderRadius: 8 }}>
                      <div style={{ fontSize: 10.5, opacity: 0.8 }}>DENSITY</div>
                      <div style={{ fontSize: 24, fontWeight: 800 }}>{activeUnit.densityKm2.toLocaleString()} /km²</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.12)', padding: 14, borderRadius: 8 }}>
                      <div style={{ fontSize: 10.5, opacity: 0.8 }}>EST. HOUSEHOLDS</div>
                      <div style={{ fontSize: 24, fontWeight: 800 }}>{Math.round(activeUnit.pop2024 / 4.4).toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              )}
              {slideIdx === 1 && (
                <div>
                  <h2 style={{ fontSize: 24, margin: '0 0 10px 0' }}>Top Sub-Units — {activeUnit.title}</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, fontSize: 12.5 }}>
                    {activeUnit.topChildren.slice(0, 8).map((c, i) => (
                      <div key={c.code} style={{ background: 'rgba(255,255,255,0.12)', padding: '8px 10px', borderRadius: 6, display: 'flex', justifyContent: 'space-between' }}>
                        <span>{i + 1}. {c.name}</span>
                        <strong>{Math.round(c.pop).toLocaleString()}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {slideIdx === 2 && (
                <div>
                  <h2 style={{ fontSize: 24, margin: '0 0 10px 0' }}>Energy, Water &amp; Telecom Baseline</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                    <div style={{ background: 'rgba(255,255,255,0.12)', padding: 14, borderRadius: 8 }}>
                      <div style={{ fontSize: 10.5, opacity: 0.8 }}>VILLAGE SOLAR MICROGRID</div>
                      <div style={{ fontSize: 22, fontWeight: 800 }}>{Math.round((activeUnit.pop2024 / 4.4) * 0.35).toLocaleString()} kWp</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.12)', padding: 14, borderRadius: 8 }}>
                      <div style={{ fontSize: 10.5, opacity: 0.8 }}>WATER PUMPING NEED</div>
                      <div style={{ fontSize: 22, fontWeight: 800 }}>{Math.round((activeUnit.pop2024 * 40) / 1000).toLocaleString()} m³/d</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.12)', padding: 14, borderRadius: 8 }}>
                      <div style={{ fontSize: 10.5, opacity: 0.8 }}>MAPPED BUILDINGS</div>
                      <div style={{ fontSize: 22, fontWeight: 800 }}>{activeUnit.bldg2024.toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              )}
              <div style={{ fontSize: 11, opacity: 0.85 }}>
                Source: Department of Population (dop.gov.mm) 2024 Census · MIMU PCodes · RFeX GeoMaps (CC BY 4.0)
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
              <button type="button" className="btn" disabled={slideIdx === 0} onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}>← Previous Slide</button>
              <button type="button" className="btn btn-primary" disabled={slideIdx === 2} onClick={() => setSlideIdx((i) => Math.min(2, i + 1))}>Next Slide →</button>
            </div>
          </div>
        </div>
      )}

      {ngoModalOpen && (
        <div className="modal-backdrop" onClick={() => setNgoModalOpen(false)}>
          <div className="modal-box" style={{ maxWidth: 660 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Population Data Tiers — Free 20 m / 15 m vs. Commercial 10 m / 5 m / 2 m / 1 m</h3>
            <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.5 }}>
              <strong>1. Public &amp; Non-Commercial (Free, CC BY-NC 4.0):</strong> Interactive browse-only 10 m map preview, <strong>Branded 10 m Map Snapshots (.png)</strong>, A4 PDF Fact Sheets, 16:9 Presentation Slides, and aggregated State/Township CSV.
            </p>
            <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.5 }}>
              <strong>2. Verified NGO / UN / Government / Academic (Free On Request, CC BY-NC 4.0):</strong> Downloadable <strong>20 m (2026) &amp; 15 m (2027)</strong> open reference population rasters and ward-level tabular summaries.
            </p>
            <p style={{ fontSize: 13, color: '#0f172a', lineHeight: 1.5, background: '#eff6ff', padding: '10px 12px', borderRadius: 8, border: '1px solid #bfdbfe' }}>
              <strong>3. Commercial Telecom &amp; Enterprise Suite (RFGeoMaps):</strong> Raw <strong>10 m Nationwide, 5 m (60 Priority Cities / 9,021 km²), 2 m &amp; 1 m Full-Metro (2,743 km²)</strong> grids integrated directly at the <strong>building level (11.95M footprints)</strong> with Day/Night mobility &amp; Ground/Upper-Floor vertical splits. Free small-area RF tool samples available for qualified MNOs/TowerCos!
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
              <a className="btn btn-teal" href="https://rfgeomaps.com/contact.html?access=institutional" target="_blank" rel="noreferrer">
                Request 20m/15m NGO / Gov Pack (CC BY-NC)
              </a>
              <a className="btn btn-primary" href="https://rfgeomaps.com/contact.html?tier=pop" target="_blank" rel="noreferrer">
                Request Commercial 10m/5m/1m Telecom Suite
              </a>
              <button type="button" className="btn" onClick={() => setNgoModalOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
