import React, { useState, useMemo } from 'react';
import {
  Map as MapIcon,
  MapPin,
  Search,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Users,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  Plus,
  Minus,
  Layers,
  ArrowRight
} from 'lucide-react';
import { SakoshaDeliverableTab, SakoshaSimpul } from '../types';

interface SakoshaRegionalMapProps {
  simpuls: SakoshaSimpul[];
  cityName: string;
  districtCount: number;
  villageCount: number;
  onAddSimpul: (newItem: Omit<SakoshaSimpul, 'id'>) => void;
  onUpdateSimpul: (id: string, patch: Partial<SakoshaSimpul>) => void;
  onNavigateTab?: (tab: SakoshaDeliverableTab) => void;
}

type MapLayerMode = 'nodes' | 'density';
type StatusFilter = 'all' | 'aktif' | 'perintisan' | 'pemetaan';

interface DistrictZoneLayout {
  kecamatan: string;
  x: number;
  y: number;
  w: number;
  h: number;
  polygonPath: string;
  centerX: number;
  centerY: number;
  nodes: SakoshaSimpul[];
  totalHafidz: number;
  totalSantri: number;
  aktifCount: number;
  perintisanCount: number;
  pemetaanCount: number;
}

function getStatusMeta(status: SakoshaSimpul['status']) {
  switch (status) {
    case 'aktif':
      return {
        label: 'Aktif Membina',
        shortLabel: 'Aktif',
        hex: '#059669',
        fillLight: '#ecfdf5',
        badgeClass:
          'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
      };
    case 'perintisan':
      return {
        label: 'Tahap Perintisan',
        shortLabel: 'Perintisan',
        hex: '#0284c7',
        fillLight: '#f0f9ff',
        badgeClass:
          'bg-sky-50 dark:bg-sky-950/50 border-sky-500/40 text-sky-700 dark:text-sky-300'
      };
    case 'pemetaan':
      return {
        label: 'Pemetaan Awal',
        shortLabel: 'Pemetaan',
        hex: '#d97706',
        fillLight: '#fffbeb',
        badgeClass:
          'bg-amber-50 dark:bg-amber-950/50 border-amber-500/40 text-amber-700 dark:text-amber-300'
      };
  }
}

export const SakoshaRegionalMap: React.FC<SakoshaRegionalMapProps> = ({
  simpuls,
  cityName,
  districtCount,
  villageCount,
  onAddSimpul,
  onUpdateSimpul,
  onNavigateTab
}) => {
  const [layerMode, setLayerMode] = useState<MapLayerMode>('nodes');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [hoveredSimpulId, setHoveredSimpulId] = useState<string | null>(null);
  const [selectedSimpulId, setSelectedSimpulId] = useState<string | null>(
    simpuls[0]?.id ?? null
  );
  const [selectedKecamatan, setSelectedKecamatan] = useState<string | null>(
    simpuls[0]?.kecamatan ?? null
  );

  // Quick Add Node Modal/Form toggle
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [qaKecamatan, setQaKecamatan] = useState('');
  const [qaKelurahan, setQaKelurahan] = useState('');
  const [qaMasjid, setQaMasjid] = useState('');
  const [qaHafidz, setQaHafidz] = useState('1');
  const [qaSantri, setQaSantri] = useState('20');
  const [qaStatus, setQaStatus] = useState<SakoshaSimpul['status']>('perintisan');

  // Filter simpuls
  const filteredSimpuls = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return simpuls.filter((s) => {
      const matchStatus = statusFilter === 'all' || s.status === statusFilter;
      const matchQuery =
        !q ||
        s.kecamatan.toLowerCase().includes(q) ||
        s.kelurahanDesa.toLowerCase().includes(q) ||
        s.rumahTahfidzMasjid.toLowerCase().includes(q) ||
        s.mitraFilantropi.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [simpuls, statusFilter, searchQuery]);

  // Group into Kecamatan territorial zones arranged cleanly across an 860 x 520 cartographic canvas
  const districtZones: DistrictZoneLayout[] = useMemo(() => {
    const map = new Map<string, SakoshaSimpul[]>();
    filteredSimpuls.forEach((item) => {
      const key = item.kecamatan.trim() || 'Kecamatan Lainnya';
      const arr = map.get(key) || [];
      arr.push(item);
      map.set(key, arr);
    });

    const entries = Array.from(map.entries());

    // Predefined organic-feeling tessellated slots for up to 6 zones, then clean grid fallback
    const presetSlots = [
      { x: 36, y: 42, w: 256, h: 200 },
      { x: 312, y: 34, w: 246, h: 196 },
      { x: 578, y: 46, w: 246, h: 204 },
      { x: 54, y: 268, w: 254, h: 210 },
      { x: 328, y: 258, w: 248, h: 218 },
      { x: 594, y: 274, w: 234, h: 204 }
    ];

    return entries.map(([kecamatan, nodes], idx) => {
      let x = 40;
      let y = 40;
      let w = 240;
      let h = 200;

      if (idx < presetSlots.length) {
        ({ x, y, w, h } = presetSlots[idx]);
      } else {
        const cols = 3;
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        w = 246;
        h = 195;
        x = 36 + col * 268;
        y = 40 + row * 224;
      }

      // Slightly chamfered territorial polygon path (map district silhouette)
      const c = 16;
      const polygonPath = `M ${x + c} ${y} L ${x + w - c * 1.4} ${y + 4} L ${x + w} ${y + c * 1.3} L ${x + w - 4} ${y + h - c} L ${x + w - c} ${y + h} L ${x + c} ${y + h - 3} L ${x} ${y + h - c * 1.2} L ${x + 3} ${y + c} Z`;

      const totalHafidz = nodes.reduce((acc, n) => acc + n.activeHafidz, 0);
      const totalSantri = nodes.reduce((acc, n) => acc + n.santriBinaan, 0);

      return {
        kecamatan,
        x,
        y,
        w,
        h,
        polygonPath,
        centerX: x + w / 2,
        centerY: y + h / 2,
        nodes,
        totalHafidz,
        totalSantri,
        aktifCount: nodes.filter((n) => n.status === 'aktif').length,
        perintisanCount: nodes.filter((n) => n.status === 'perintisan').length,
        pemetaanCount: nodes.filter((n) => n.status === 'pemetaan').length
      };
    });
  }, [filteredSimpuls]);

  // Helper unused ref avoidance: compute canvas height based on zones
  const svgHeight = useMemo(() => {
    const maxY = districtZones.reduce((acc, z) => Math.max(acc, z.y + z.h), 480);
    return Math.max(510, maxY + 34);
  }, [districtZones]);

  // Compute node marker positions inside each district zone without overlap
  const nodePositions = useMemo(() => {
    const positions: Record<string, { cx: number; cy: number }> = {};

    districtZones.forEach((zone) => {
      const innerTop = zone.y + 62;
      const innerLeft = zone.x + 34;
      const innerW = Math.max(120, zone.w - 68);
      const innerH = Math.max(80, zone.h - 92);
      const cols = zone.nodes.length <= 1 ? 1 : 2;
      const rows = Math.ceil(zone.nodes.length / cols);

      zone.nodes.forEach((node, i) => {
        if (node.coordinates) {
          positions[node.id] = { cx: node.coordinates.x, cy: node.coordinates.y };
          return;
        }
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx =
          cols === 1
            ? zone.x + zone.w / 2
            : innerLeft + ((col + 0.5) * innerW) / cols;
        const cy =
          rows === 1
            ? innerTop + innerH / 2
            : innerTop + ((row + 0.5) * innerH) / rows;
        positions[node.id] = { cx: Math.round(cx), cy: Math.round(cy) };
      });
    });

    return positions;
  }, [districtZones]);

  const hoveredSimpul = useMemo(
    () => simpuls.find((s) => s.id === hoveredSimpulId) ?? null,
    [simpuls, hoveredSimpulId]
  );

  const selectedSimpul = useMemo(
    () => simpuls.find((s) => s.id === selectedSimpulId) ?? filteredSimpuls[0] ?? null,
    [simpuls, selectedSimpulId, filteredSimpuls]
  );

  const activeDistrict = useMemo(() => {
    const targetKec = selectedKecamatan || selectedSimpul?.kecamatan;
    return (
      districtZones.find((z) => z.kecamatan === targetKec) ?? districtZones[0] ?? null
    );
  }, [districtZones, selectedKecamatan, selectedSimpul]);

  const citySummary = useMemo(() => {
    const uniqueDistricts = new Set(simpuls.map((s) => s.kecamatan.trim())).size;
    const totalHafidz = simpuls.reduce((acc, s) => acc + s.activeHafidz, 0);
    const totalSantri = simpuls.reduce((acc, s) => acc + s.santriBinaan, 0);
    const districtCoveragePct = Math.min(
      100,
      Math.round((uniqueDistricts / Math.max(1, districtCount)) * 100)
    );
    const villageCoveragePct = Math.min(
      100,
      Math.round((simpuls.length / Math.max(1, villageCount)) * 100)
    );
    return {
      uniqueDistricts,
      totalHafidz,
      totalSantri,
      districtCoveragePct,
      villageCoveragePct
    };
  }, [simpuls, districtCount, villageCount]);

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaKecamatan.trim() || !qaKelurahan.trim() || !qaMasjid.trim()) return;

    onAddSimpul({
      kecamatan: qaKecamatan.trim(),
      kelurahanDesa: qaKelurahan.trim(),
      rumahTahfidzMasjid: qaMasjid.trim(),
      activeHafidz: Math.max(0, parseInt(qaHafidz, 10) || 0),
      santriBinaan: Math.max(0, parseInt(qaSantri, 10) || 0),
      mitraFilantropi: 'Swadaya Jamaah & PWA',
      status: qaStatus
    });

    setSelectedKecamatan(qaKecamatan.trim());
    setQaKecamatan('');
    setQaKelurahan('');
    setQaMasjid('');
    setShowQuickAdd(false);
  };

  return (
    <section
      aria-label="Peta Interaktif Wilayah Kota & Kecamatan SaKoSHa"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5"
    >
      {/* Header & Layer Controls */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <MapIcon className="w-3.5 h-3.5" />
            <span>Pemetaan Spasial Kota &amp; Kecamatan · {cityName}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Peta Sebaran Rumah Tahfidz &amp; Jumlah Hafidz SaKoSHa
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Klik wilayah kecamatan atau titik rumah tahfidz pada peta untuk meninjau sebaran hafidz pembina, rasio santri binaan, serta memperbarui status pembinaan secara langsung.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl self-start xl:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setLayerMode('nodes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              layerMode === 'nodes'
                ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Sebaran Rumah Tahfidz</span>
          </button>
          <button
            type="button"
            onClick={() => setLayerMode('density')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              layerMode === 'density'
                ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Kepadatan Hafidz Kecamatan</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kecamatan, kelurahan, atau rumah tahfidz..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'aktif', label: 'Aktif' },
              { id: 'perintisan', label: 'Perintisan' },
              { id: 'pemetaan', label: 'Pemetaan' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id as StatusFilter)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === f.id
                    ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setShowQuickAdd((v) => !v);
              if (activeDistrict && !qaKecamatan) {
                setQaKecamatan(activeDistrict.kecamatan);
              }
            }}
            className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Petakan Titik Baru</span>
          </button>
        </div>
      </div>

      {/* Collapsible Quick-Add Map Point Form */}
      {showQuickAdd && (
        <form
          onSubmit={handleQuickAddSubmit}
          className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-emerald-500/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 text-xs items-end"
        >
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Kecamatan *
            </label>
            <input
              type="text"
              required
              value={qaKecamatan}
              onChange={(e) => setQaKecamatan(e.target.value)}
              placeholder="mis. Kec. Sukajadi"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Kelurahan / Desa *
            </label>
            <input
              type="text"
              required
              value={qaKelurahan}
              onChange={(e) => setQaKelurahan(e.target.value)}
              placeholder="mis. Kel. Pasteur"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nama Rumah Tahfidz / Masjid *
            </label>
            <input
              type="text"
              required
              value={qaMasjid}
              onChange={(e) => setQaMasjid(e.target.value)}
              placeholder="mis. Rumah Tahfidz Al-Fajr"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Jml Hafidz
            </label>
            <input
              type="number"
              min={0}
              value={qaHafidz}
              onChange={(e) => setQaHafidz(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Status
            </label>
            <select
              value={qaStatus}
              onChange={(e) => setQaStatus(e.target.value as SakoshaSimpul['status'])}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="aktif">Aktif</option>
              <option value="perintisan">Perintisan</option>
              <option value="pemetaan">Pemetaan</option>
            </select>
          </div>
          <button
            type="submit"
            className="py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer whitespace-nowrap"
          >
            Simpan ke Peta
          </button>
        </form>
      )}

      {/* Two-Zone Spatial Stage + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT: Interactive Cartographic Map Viewport (8 cols) */}
        <div className="xl:col-span-8 space-y-3">
          <div className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Map Top Floating Controls */}
            <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
              <div className="pointer-events-auto px-3 py-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-700 dark:text-slate-200 backdrop-blur-xs">
                {cityName} · <span className="tabular-nums font-bold">{districtZones.length}</span> Kec. Terpetakan · <span className="tabular-nums font-bold">{filteredSimpuls.length}</span> Titik
              </div>

              <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 backdrop-blur-xs">
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))}
                  title="Perbesar peta"
                  className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <span className="px-1.5 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {Math.round(zoomScale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
                  title="Perkecil peta"
                  className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomScale(1)}
                  title="Reset zoom"
                  className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Interactive SVG Territorial Map */}
            <div className="overflow-auto">
              <svg
                viewBox={`0 0 860 ${svgHeight}`}
                className="w-full h-auto block select-none transition-transform duration-200 origin-center"
                style={{ transform: `scale(${zoomScale})` }}
                role="img"
                aria-label={`Peta interaktif sebaran rumah tahfidz dan hafidz ${cityName}`}
              >
                <defs>
                  <pattern id="map-coord-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-200/75 dark:text-slate-800/60"
                      strokeWidth="0.75"
                    />
                  </pattern>
                </defs>

                {/* Cartographic Grid */}
                <rect width="860" height={svgHeight} fill="url(#map-coord-grid)" />

                {/* Compass Indicator Bottom-Right */}
                <g transform={`translate(815, ${svgHeight - 36})`}>
                  <circle
                    r="16"
                    className="fill-white/90 dark:fill-slate-900/90"
                    stroke="currentColor"
                    style={{ color: 'rgb(148 163 184 / 0.5)' }}
                  />
                  <path d="M 0 -10 L 4 2 L 0 -1 L -4 2 Z" fill="#059669" />
                  <text
                    y="12"
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[8px] font-mono font-bold"
                  >
                    U
                  </text>
                </g>

                {/* Inter-District Collaboration Corridors */}
                {districtZones.map((zone, idx) => {
                  const nextZone = districtZones[idx + 1];
                  if (!nextZone) return null;
                  return (
                    <line
                      key={`corridor-${zone.kecamatan}-${nextZone.kecamatan}`}
                      x1={zone.centerX}
                      y1={zone.centerY}
                      x2={nextZone.centerX}
                      y2={nextZone.centerY}
                      stroke="#0284c7"
                      strokeOpacity="0.22"
                      strokeWidth="1.5"
                      strokeDasharray="5 5"
                    />
                  );
                })}

                {/* District Territorial Polygons */}
                {districtZones.map((zone) => {
                  const isZoneSelected = activeDistrict?.kecamatan === zone.kecamatan;
                  // Choropleth opacity based on Hafidz density
                  const densityRatio = Math.min(1, zone.totalHafidz / 5);
                  const densityFill =
                    layerMode === 'density'
                      ? `rgba(5, 150, 105, ${0.08 + densityRatio * 0.28})`
                      : isZoneSelected
                        ? 'rgba(16, 185, 129, 0.08)'
                        : 'rgba(255, 255, 255, 0.55)';

                  return (
                    <g
                      key={zone.kecamatan}
                      onClick={() => {
                        setSelectedKecamatan(zone.kecamatan);
                        if (zone.nodes[0]) setSelectedSimpulId(zone.nodes[0].id);
                      }}
                      className="cursor-pointer"
                    >
                      <path
                        d={zone.polygonPath}
                        fill={densityFill}
                        className={
                          layerMode === 'density'
                            ? 'transition-colors duration-200'
                            : 'dark:fill-slate-900/70 transition-colors duration-200'
                        }
                        stroke={isZoneSelected ? '#059669' : '#94a3b8'}
                        strokeWidth={isZoneSelected ? 2.2 : 1.2}
                        strokeOpacity={isZoneSelected ? 0.95 : 0.45}
                      />

                      {/* Kecamatan Header Label */}
                      <text
                        x={zone.x + 16}
                        y={zone.y + 24}
                        className="fill-slate-900 dark:fill-white text-[12px] font-bold"
                      >
                        {zone.kecamatan}
                      </text>
                      <text
                        x={zone.x + 16}
                        y={zone.y + 40}
                        className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono font-semibold"
                      >
                        {zone.totalHafidz} Hafidz · {zone.nodes.length} Rumah Tahfidz · {zone.totalSantri} Binaan
                      </text>

                      {/* Large Density Readout when in Density Mode */}
                      {layerMode === 'density' && (
                        <g transform={`translate(${zone.centerX}, ${zone.centerY + 18})`}>
                          <rect
                            x="-56"
                            y="-22"
                            width="112"
                            height="44"
                            rx="10"
                            className="fill-white/95 dark:fill-slate-900/95"
                            stroke="#059669"
                            strokeOpacity="0.4"
                          />
                          <text
                            y="-3"
                            textAnchor="middle"
                            className="fill-emerald-700 dark:fill-emerald-400 text-[16px] font-mono font-bold"
                          >
                            {zone.totalHafidz} Hafidz
                          </text>
                          <text
                            y="13"
                            textAnchor="middle"
                            className="fill-slate-500 dark:fill-slate-400 text-[9.5px]"
                          >
                            {zone.aktifCount} Aktif · {zone.perintisanCount + zone.pemetaanCount} Rintis
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Rumah Tahfidz & Masjid Pins (shown clearly in Nodes Mode or subtle in Density Mode) */}
                {layerMode === 'nodes' &&
                  filteredSimpuls.map((node) => {
                    const pos = nodePositions[node.id];
                    if (!pos) return null;
                    const meta = getStatusMeta(node.status);
                    const isSelected = selectedSimpul?.id === node.id;
                    const isHovered = hoveredSimpulId === node.id;
                    const pinRadius = Math.max(15, Math.min(24, 13 + node.activeHafidz * 2));

                    return (
                      <g
                        key={node.id}
                        transform={`translate(${pos.cx}, ${pos.cy})`}
                        onMouseEnter={() => setHoveredSimpulId(node.id)}
                        onMouseLeave={() => setHoveredSimpulId(null)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSimpulId(node.id);
                          setSelectedKecamatan(node.kecamatan);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedSimpulId(node.id);
                            setSelectedKecamatan(node.kecamatan);
                          }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-label={`${node.rumahTahfidzMasjid}, ${node.activeHafidz} Hafidz`}
                        className="cursor-pointer focus:outline-none"
                      >
                        {/* Outer Selection / Hover Halo */}
                        {(isSelected || isHovered) && (
                          <circle
                            r={pinRadius + 6}
                            fill="none"
                            stroke={meta.hex}
                            strokeWidth="2"
                            strokeOpacity="0.85"
                          />
                        )}

                        {/* Dashed Outer Ring for Perintisan/Pemetaan */}
                        {node.status !== 'aktif' && (
                          <circle
                            r={pinRadius + 3}
                            fill="none"
                            stroke={meta.hex}
                            strokeWidth="1.2"
                            strokeDasharray="3 3"
                          />
                        )}

                        {/* Main Node Marker */}
                        <circle
                          r={pinRadius}
                          fill={meta.hex}
                          className="transition-transform duration-150"
                          style={{
                            transform: isHovered ? 'scale(1.08)' : 'scale(1)'
                          }}
                        />

                        {/* Hafidz Count inside Marker */}
                        <text
                          y="4"
                          textAnchor="middle"
                          className="fill-white text-[12px] font-mono font-bold"
                        >
                          {node.activeHafidz}
                        </text>

                        {/* Compact Label Pill Below Pin */}
                        <rect
                          x="-66"
                          y={pinRadius + 5}
                          width="132"
                          height="20"
                          rx="6"
                          className="fill-white/95 dark:fill-slate-900/95"
                          stroke={isSelected ? meta.hex : 'currentColor'}
                          strokeWidth={isSelected ? 1.4 : 0.8}
                          style={
                            isSelected
                              ? undefined
                              : { color: 'rgb(203 213 225 / 0.85)' }
                          }
                        />
                        <text
                          y={pinRadius + 18}
                          textAnchor="middle"
                          className="fill-slate-800 dark:fill-slate-100 text-[9.5px] font-semibold"
                        >
                          {node.rumahTahfidzMasjid.length > 21
                            ? `${node.rumahTahfidzMasjid.slice(0, 19)}…`
                            : node.rumahTahfidzMasjid}
                        </text>
                      </g>
                    );
                  })}

                {/* Empty Search Fallback inside SVG */}
                {filteredSimpuls.length === 0 && (
                  <g transform="translate(430, 250)">
                    <text
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[14px] font-semibold"
                    >
                      Tidak ada simpul wilayah yang sesuai filter atau pencarian.
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Live Hover Inspection Strip docked cleanly at bottom of Map */}
            <div className="border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-3">
              {hoveredSimpul ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {hoveredSimpul.rumahTahfidzMasjid}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {hoveredSimpul.kelurahanDesa}, {hoveredSimpul.kecamatan}
                    </span>
                  </div>
                  <div className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                    {hoveredSimpul.activeHafidz} Hafidz · {hoveredSimpul.santriBinaan} Binaan · {getStatusMeta(hoveredSimpul.status).shortLabel}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                      <span>Aktif Membina</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />
                      <span>Perintisan</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" />
                      <span>Pemetaan Awal</span>
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Angka di dalam pin menunjukkan jumlah Hafidz Pembina aktif
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: District & Rumah Tahfidz Inspector Panel (4 cols) */}
        <aside className="xl:col-span-4 space-y-4">
          {/* City Coverage Progress Card */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Cakupan Peta {cityName}
              </span>
              <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                {citySummary.totalHafidz} Hafidz · {citySummary.totalSantri} Santri
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  <span>Kecamatan</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200">
                    {citySummary.uniqueDistricts}/{districtCount}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${Math.max(4, citySummary.districtCoveragePct)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  <span>Simpul Desa/Kel.</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200">
                    {simpuls.length}/{villageCount}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-sky-600 rounded-full"
                    style={{ width: `${Math.max(4, citySummary.villageCoveragePct)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Selected District Card */}
          {activeDistrict && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    WILAYAH KECAMATAN TERPILIH
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {activeDistrict.kecamatan}
                  </h3>
                </div>
                <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Titik</div>
                  <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                    {activeDistrict.nodes.length}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Hafidz</div>
                  <div className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                    {activeDistrict.totalHafidz}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Binaan</div>
                  <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                    {activeDistrict.totalSantri}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Daftar Rumah Tahfidz di Kecamatan Ini:
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {activeDistrict.nodes.map((n) => {
                    const isCurrent = selectedSimpul?.id === n.id;
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setSelectedSimpulId(n.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                          isCurrent
                            ? 'bg-white dark:bg-slate-900 border-emerald-500 dark:border-emerald-400'
                            : 'bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-white truncate">
                            {n.rumahTahfidzMasjid}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {n.kelurahanDesa}
                          </div>
                        </div>
                        <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                          {n.activeHafidz} Hafidz
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Selected Rumah Tahfidz Live Editor Card */}
          {selectedSimpul && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3.5 text-xs">
              <div className="pb-2.5 border-b border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                    DETAIL SIMPUL &amp; RUMAH TAHFIDZ
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold inline-flex items-center gap-1 ${getStatusMeta(selectedSimpul.status).badgeClass}`}
                  >
                    {selectedSimpul.status === 'aktif' ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Compass className="w-3 h-3" />
                    )}
                    <span>{getStatusMeta(selectedSimpul.status).shortLabel}</span>
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {selectedSimpul.rumahTahfidzMasjid}
                </h4>
                <div className="text-slate-600 dark:text-slate-300">
                  {selectedSimpul.kelurahanDesa} · {selectedSimpul.kecamatan}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Mitra: {selectedSimpul.mitraFilantropi}
                </div>
              </div>

              {/* Live Adjust Hafidz & Santri */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <BookOpen className="w-3 h-3 text-emerald-600" />
                    <span>Hafidz Aktif</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSimpul(selectedSimpul.id, {
                          activeHafidz: Math.max(0, selectedSimpul.activeHafidz - 1)
                        })
                      }
                      className="p-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      aria-label="Kurangi hafidz"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono tabular-nums text-sm font-bold text-emerald-700 dark:text-emerald-400">
                      {selectedSimpul.activeHafidz}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSimpul(selectedSimpul.id, {
                          activeHafidz: selectedSimpul.activeHafidz + 1
                        })
                      }
                      className="p-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      aria-label="Tambah hafidz"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Users className="w-3 h-3 text-sky-600" />
                    <span>Santri Binaan</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSimpul(selectedSimpul.id, {
                          santriBinaan: Math.max(0, selectedSimpul.santriBinaan - 5)
                        })
                      }
                      className="p-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      aria-label="Kurangi santri"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono tabular-nums text-sm font-bold text-slate-900 dark:text-white">
                      {selectedSimpul.santriBinaan}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSimpul(selectedSimpul.id, {
                          santriBinaan: selectedSimpul.santriBinaan + 5
                        })
                      }
                      className="p-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      aria-label="Tambah santri"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Status Toggle Buttons */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Ubah Status Pembinaan Titik Ini:
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['aktif', 'perintisan', 'pemetaan'] as SakoshaSimpul['status'][]).map((st) => {
                    const isCurrent = selectedSimpul.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onUpdateSimpul(selectedSimpul.id, { status: st })}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
                        }`}
                      >
                        {st === 'aktif' ? 'Aktif' : st === 'perintisan' ? 'Perintisan' : 'Pemetaan'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('institutional')}
                  className="w-full pt-2 border-t border-slate-200 dark:border-slate-800 text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center justify-center gap-1.5 hover:underline cursor-pointer"
                >
                  <span>Kelola Tabel Lengkap Simpul Wilayah</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
};
