import React, { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { MapboxOverlay } from '@deck.gl/mapbox';
import { ColumnLayer, PathLayer, PolygonLayer, ScatterplotLayer } from '@deck.gl/layers';
import { RotateCcw } from 'lucide-react';
import { useTollStore } from '../store/useTollStore';
import {
  BucketId,
  CAPITAL_BUCKETS,
  CBD_CORDON_POLYGON,
  CBD_HUB_COORDS,
  ENTRY_GANTRIES,
  INTERNATIONAL_PEERS,
  OVERVIEW_CAMERA,
  SIXTIETH_ST_LINE,
  createCirclePolygon,
  getYearData,
  getEntryPoint,
  netCongestionToll,
  separateTunnelToll,
  fmtMoney,
  EntryPointId,
} from '../data/nycTollData';

const DARK_STYLE_URL = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';
const SAS2_ORIGIN: [number, number] = [-73.9472, 40.7843]; // 96th St & 2nd Ave

interface ColumnDatum {
  bucketId: BucketId;
  bucketName: string;
  nodeName: string;
  borough: string;
  detail: string;
  coordinates: [number, number];
  elevation: number;
  color: [number, number, number];
  allocationLabel: string;
}

interface CorridorDatum {
  bucketId: BucketId;
  bucketName: string;
  name: string;
  path: [number, number][];
  color: [number, number, number];
}

interface MapPulse {
  start: [number, number];
  end: [number, number];
  progress: number;
  speed: number;
  color: [number, number, number];
  radius: number;
}

interface HoverInfo {
  x: number;
  y: number;
  title: string;
  subtitle: string;
  badge?: string;
  hint?: string;
}

export const Map3DPane: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const overlayRef = useRef<MapboxOverlay | null>(null);

  const {
    selectedBucketId,
    hoveredBucketId,
    selectBucket,
    setHoveredBucket,
    viewMode,
    peerIndex,
    showReachRing,
    selectedYear,
    lastPulseAt,
    cameraCommand,
    resetCamera,
    mobileTab,
    selectedEntryPoint,
    setEntryPoint,
    entryPulse,
  } = useTollStore();

  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const pulsesRef = useRef<MapPulse[]>([]);
  const [pulsePositions, setPulsePositions] = useState<
    { position: [number, number]; color: [number, number, number]; radius: number }[]
  >([]);

  const yearData = getYearData(selectedYear);
  const selectedPeer = INTERNATIONAL_PEERS[peerIndex] ?? INTERNATIONAL_PEERS[1];
  const nycPeer = INTERNATIONAL_PEERS[0];

  // Flatten 3D project columns across all 5 boroughs
  const columnData = useMemo<ColumnDatum[]>(() => {
    const list: ColumnDatum[] = [];
    for (const bucket of CAPITAL_BUCKETS) {
      for (const node of bucket.nodes) {
        const baseHeight =
          viewMode === 'debt'
            ? bucket.crzAllocationB * 520 * node.weight
            : bucket.cashYr1AllocatedM * 6.5 * node.weight;
        list.push({
          bucketId: bucket.id,
          bucketName: bucket.plainName,
          nodeName: node.name,
          borough: node.borough,
          detail: node.detail,
          coordinates: node.coordinates,
          elevation: baseHeight,
          color: bucket.rgb,
          allocationLabel:
            viewMode === 'debt'
              ? `${bucket.crzAllocationB.toFixed(0)}B of the $15B`
              : `~${bucket.cashYr1AllocatedM}M of early borrowed spending`,
        });
      }
    }
    return list;
  }, [viewMode]);

  // Flatten transit corridor paths
  const corridorData = useMemo<CorridorDatum[]>(() => {
    const list: CorridorDatum[] = [];
    for (const bucket of CAPITAL_BUCKETS) {
      for (const c of bucket.corridors) {
        list.push({
          bucketId: bucket.id,
          bucketName: bucket.plainName,
          name: c.name,
          path: c.path,
          color: bucket.rgb,
        });
      }
    }
    return list;
  }, []);

  // Comparative geodesic reach circles for Reality Check #2
  const reachCircles = useMemo(() => {
    if (!showReachRing) return [];
    const peerPoly = createCirclePolygon(
      SAS2_ORIGIN[0],
      SAS2_ORIGIN[1],
      selectedPeer.milesFor15B
    );
    const nycPoly = createCirclePolygon(
      SAS2_ORIGIN[0],
      SAS2_ORIGIN[1],
      nycPeer.milesFor15B
    );
    return [
      {
        id: 'peer-ring',
        polygon: peerPoly,
        color: selectedPeer.rgb,
        fillAlpha: 22,
        strokeAlpha: 210,
      },
      {
        id: 'nyc-ring',
        polygon: nycPoly,
        color: nycPeer.rgb,
        fillAlpha: 65,
        strokeAlpha: 255,
      },
    ];
  }, [showReachRing, selectedPeer, nycPeer]);

  // Initialize MapLibre GL JS + Deck.gl MapboxOverlay once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: DARK_STYLE_URL,
      center: [OVERVIEW_CAMERA.longitude, OVERVIEW_CAMERA.latitude],
      zoom: OVERVIEW_CAMERA.zoom,
      pitch: OVERVIEW_CAMERA.pitch,
      bearing: OVERVIEW_CAMERA.bearing,
      antialias: true,
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-left');

    const overlay = new MapboxOverlay({
      interleaved: false,
      layers: [],
    });

    map.on('load', () => {
      map.addControl(overlay as unknown as maplibregl.IControl);
      overlayRef.current = overlay;
      setMapReady(true);
    });

    mapRef.current = map;

    return () => {
      if (overlayRef.current) {
        overlayRef.current.finalize();
        overlayRef.current = null;
      }
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Resize MapLibre when switching to the mobile 'map' tab
  useEffect(() => {
    if (mobileTab === 'map' && mapRef.current) {
      const t = setTimeout(() => mapRef.current?.resize(), 60);
      return () => clearTimeout(t);
    }
  }, [mobileTab]);

  // Respond to camera commands (flyTo when selecting a bucket or preset)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !cameraCommand) return;
    map.flyTo({
      center: [cameraCommand.longitude, cameraCommand.latitude],
      zoom: cameraCommand.zoom,
      pitch: cameraCommand.pitch,
      bearing: cameraCommand.bearing,
      duration: 1100,
      essential: true,
    });
  }, [cameraCommand]);

  // When Reach Ring is toggled ON and peer has large radius, zoom out gently so user sees the scale
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !showReachRing) return;
    const zoomForMiles =
      selectedPeer.milesFor15B <= 5
        ? 11.6
        : selectedPeer.milesFor15B <= 30
        ? 9.2
        : selectedPeer.milesFor15B <= 55
        ? 8.5
        : 8.1;
    map.flyTo({
      center: SAS2_ORIGIN,
      zoom: zoomForMiles,
      pitch: 42,
      bearing: -10,
      duration: 950,
    });
  }, [showReachRing, selectedPeer]);

  // Spawn animated toll pulses across the 3D map when "Cross 60th St" is clicked
  useEffect(() => {
    if (!lastPulseAt) return;
    const spawned: MapPulse[] = [];
    // Phase 1: Every gantry fires amber toll particles into Midtown CBD Lockbox Hub
    for (const g of ENTRY_GANTRIES.filter((g) => g.entry === selectedEntryPoint)) {
      spawned.push({
        start: g.coordinates,
        end: CBD_HUB_COORDS,
        progress: 0,
        speed: 0.022 + Math.random() * 0.008,
        color: [251, 191, 36],
        radius: 260,
      });
    }
    // Phase 2: Hub fires colored capital-bond pulses out to all 5-borough project nodes
    for (const bucket of CAPITAL_BUCKETS) {
      for (const node of bucket.nodes) {
        spawned.push({
          start: CBD_HUB_COORDS,
          end: node.coordinates,
          progress: -0.45 - Math.random() * 0.15,
          speed: 0.018 + Math.random() * 0.006,
          color: bucket.rgb,
          radius: 220,
        });
      }
    }
    pulsesRef.current = [...pulsesRef.current.slice(-40), ...spawned];
  }, [lastPulseAt, selectedEntryPoint]);

  // Fire pulses from the matching gantries when an entry point is picked (picker or gantry click)
  useEffect(() => {
    if (!entryPulse) return;
    const spawned: MapPulse[] = [];
    for (const g of ENTRY_GANTRIES.filter((g) => g.entry === entryPulse.entry)) {
      for (let k = 0; k < 3; k++) {
        spawned.push({
          start: g.coordinates,
          end: CBD_HUB_COORDS,
          progress: -k * 0.18,
          speed: 0.02 + Math.random() * 0.006,
          color: [251, 191, 36],
          radius: 280,
        });
      }
    }
    pulsesRef.current = [...pulsesRef.current.slice(-30), ...spawned];
  }, [entryPulse]);

  // Smooth requestAnimationFrame loop for 3D map toll particles
  useEffect(() => {
    let rafId = 0;
    let frame = 0;

    const tick = () => {
      frame++;
      // Subtle ambient pulse every ~45 frames so map feels alive
      if (frame % 45 === 0 && pulsesRef.current.length < 18) {
        const gantry = ENTRY_GANTRIES[Math.floor(Math.random() * ENTRY_GANTRIES.length)];
        pulsesRef.current.push({
          start: gantry.coordinates,
          end: CBD_HUB_COORDS,
          progress: 0,
          speed: 0.011,
          color: [245, 158, 11],
          radius: 170,
        });
      }

      if (pulsesRef.current.length > 0) {
        const next: MapPulse[] = [];
        const rendered: { position: [number, number]; color: [number, number, number]; radius: number }[] = [];

        for (const p of pulsesRef.current) {
          p.progress += p.speed;
          if (p.progress > 1) continue;
          next.push(p);
          if (p.progress < 0) continue;
          const lng = p.start[0] + (p.end[0] - p.start[0]) * p.progress;
          const lat = p.start[1] + (p.end[1] - p.start[1]) * p.progress;
          rendered.push({
            position: [lng, lat],
            color: p.color,
            radius: p.radius,
          });
        }

        pulsesRef.current = next;
        setPulsePositions(rendered);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Update Deck.gl layers whenever state or particles change
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay || !mapReady) return;

    const layers = [
      // 1. Comparative International Reach Rings (underneath columns)
      ...(showReachRing
        ? [
            new PolygonLayer({
              id: 'international-reach-rings',
              data: reachCircles,
              getPolygon: (d) => d.polygon,
              getFillColor: (d: { color: [number, number, number]; fillAlpha: number }): [number, number, number, number] => [d.color[0], d.color[1], d.color[2], d.fillAlpha],
              getLineColor: (d: { color: [number, number, number]; strokeAlpha: number }): [number, number, number, number] => [d.color[0], d.color[1], d.color[2], d.strokeAlpha],
              getLineWidth: 3,
              lineWidthMinPixels: 2.5,
              stroked: true,
              filled: true,
              pickable: false,
            }),
          ]
        : []),

      // 2. Glowing 60th Street CBD Cordon Polygon
      new PolygonLayer({
        id: 'cbd-cordon-polygon',
        data: [{ polygon: CBD_CORDON_POLYGON }],
        getPolygon: (d) => d.polygon,
        getFillColor: [245, 158, 11, 28],
        getLineColor: [251, 191, 36, 220],
        getLineWidth: 55,
        lineWidthMinPixels: 2.5,
        stroked: true,
        filled: true,
        pickable: false,
      }),

      // 3. Highlighted 60th Street Northern Gantry Border
      new PathLayer({
        id: 'sixtieth-st-gantry-line',
        data: [{ path: SIXTIETH_ST_LINE }],
        getPath: (d) => d.path,
        getColor: [251, 191, 36, 255],
        getWidth: 110,
        widthMinPixels: 4,
        pickable: false,
      }),

      // 4. Transit Corridor Paths (SAS Ph2, 6 Av CBTC, Fulton-Liberty CBTC, LIRR, MNR)
      new PathLayer<CorridorDatum>({
        id: 'transit-corridors',
        data: corridorData,
        getPath: (d) => d.path,
        getColor: (d) => {
          const isSelected = selectedBucketId === d.bucketId;
          const isHovered = hoveredBucketId === d.bucketId;
          const isDimmed = selectedBucketId !== null && !isSelected;
          return [...d.color, isSelected || isHovered ? 255 : isDimmed ? 65 : 205];
        },
        getWidth: (d) =>
          selectedBucketId === d.bucketId || hoveredBucketId === d.bucketId ? 140 : 85,
        widthMinPixels: 3,
        rounded: true,
        pickable: true,
        onHover: (info) => {
          if (info.object) {
            setHoveredBucket(info.object.bucketId);
            setHoverInfo({
              x: info.x,
              y: info.y,
              title: info.object.name,
              subtitle: info.object.bucketName,
              badge: 'TRANSIT CORRIDOR',
              hint: 'Click for the receipt',
            });
          } else {
            setHoveredBucket(null);
            setHoverInfo(null);
          }
        },
        onClick: (info) => {
          if (info.object) {
            selectBucket(info.object.bucketId, true);
          }
        },
        updateTriggers: {
          getColor: [selectedBucketId, hoveredBucketId],
          getWidth: [selectedBucketId, hoveredBucketId],
        },
      }),

      // 5. 3D Extruded Project Columns across all 5 Boroughs
      new ColumnLayer<ColumnDatum>({
        id: 'capital-project-columns',
        data: columnData,
        diskResolution: 16,
        radius: 245,
        extruded: true,
        elevationScale: 1,
        getPosition: (d) => d.coordinates,
        getElevation: (d) => {
          const boost =
            selectedBucketId === d.bucketId || hoveredBucketId === d.bucketId ? 1.32 : 1.0;
          return d.elevation * boost;
        },
        getFillColor: (d) => {
          const isSelected = selectedBucketId === d.bucketId;
          const isHovered = hoveredBucketId === d.bucketId;
          const isDimmed = selectedBucketId !== null && !isSelected;
          return [...d.color, isSelected || isHovered ? 250 : isDimmed ? 75 : 215];
        },
        getLineColor: [255, 255, 255, 160],
        stroked: true,
        lineWidthMinPixels: 1,
        pickable: true,
        onHover: (info) => {
          if (info.object) {
            setHoveredBucket(info.object.bucketId);
            setHoverInfo({
              x: info.x,
              y: info.y,
              title: info.object.nodeName,
              subtitle: `${info.object.borough} · ${info.object.detail}`,
              badge: info.object.allocationLabel,
              hint: 'Click for the receipt',
            });
          } else {
            setHoveredBucket(null);
            setHoverInfo(null);
          }
        },
        onClick: (info) => {
          if (info.object) {
            selectBucket(info.object.bucketId, true);
          }
        },
        transitions: {
          getElevation: 450,
        },
        updateTriggers: {
          getElevation: [selectedBucketId, hoveredBucketId, viewMode],
          getFillColor: [selectedBucketId, hoveredBucketId],
        },
      }),

      // 6. Entry Gantry Markers (Bridges, Tunnels, 60th St Avenues)
      new ScatterplotLayer<(typeof ENTRY_GANTRIES)[number]>({
        id: 'entry-gantries',
        data: ENTRY_GANTRIES,
        getPosition: (d) => d.coordinates,
        getFillColor: (d): [number, number, number, number] =>
          d.entry === selectedEntryPoint ? [251, 191, 36, 255] : [251, 191, 36, 110],
        getLineColor: (d): [number, number, number, number] =>
          d.entry === selectedEntryPoint ? [255, 255, 255, 255] : [7, 11, 18, 255],
        getRadius: (d) => (d.entry === selectedEntryPoint ? 230 : 160),
        radiusMinPixels: 5,
        radiusMaxPixels: 12,
        stroked: true,
        lineWidthMinPixels: 1.5,
        pickable: true,
        onHover: (info) => {
          if (info.object) {
            const g = info.object;
            const ep = getEntryPoint(g.entry);
            const net = netCongestionToll(g.entry, yearData.tollRate);
            const sep = separateTunnelToll(g.entry, selectedYear);
            const parts = [
              `Congestion toll: ${fmtMoney(net)}`,
              ep.credit > 0
                ? `Crossing credit: −${fmtMoney(ep.credit)} (from ${fmtMoney(yearData.tollRate)})`
                : 'Crossing credit: $0.00',
            ];
            if (sep) parts.push(`Separate tunnel toll: ${fmtMoney(sep.amount)}`);
            setHoverInfo({
              x: info.x,
              y: info.y,
              title: g.name,
              subtitle: `${parts.join(' · ')}. ${g.dailyShare}`,
              badge: `${ep.name.toUpperCase()} · PEAK E-ZPASS`,
              hint: 'Click to pick this entry point',
            });
          } else {
            setHoverInfo(null);
          }
        },
        onClick: (info) => {
          if (info.object) setEntryPoint(info.object.entry as EntryPointId, true);
        },
        updateTriggers: {
          getFillColor: [selectedEntryPoint],
          getLineColor: [selectedEntryPoint],
          getRadius: [selectedEntryPoint],
        },
      }),

      // 7. Animated Toll Particle Pulses
      new ScatterplotLayer({
        id: 'toll-particle-pulses',
        data: pulsePositions,
        getPosition: (d) => d.position,
        getFillColor: (d: { color: [number, number, number] }): [number, number, number, number] => [d.color[0], d.color[1], d.color[2], 245],
        getRadius: (d) => d.radius,
        radiusMinPixels: 4,
        radiusMaxPixels: 10,
        pickable: false,
      }),
    ];

    overlay.setProps({ layers });
  }, [
    mapReady,
    columnData,
    corridorData,
    reachCircles,
    showReachRing,
    selectedBucketId,
    hoveredBucketId,
    viewMode,
    pulsePositions,
    yearData.tollRate,
    selectedEntryPoint,
    selectedYear,
    setEntryPoint,
    selectBucket,
    setHoveredBucket,
  ]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

      {/* Compact camera reset */}
      <button
        onClick={resetCamera}
        title="Reset to 5-borough view"
        style={{
          position: 'absolute',
          top: 12,
          left: 12,
          zIndex: 10,
          ...hudBtnStyle(false),
        }}
      >
        <RotateCcw size={12} />
        <span>Reset view</span>
      </button>

      {/* Minimal plain-English legend */}
      <div
        style={{
          position: 'absolute',
          bottom: 26,
          right: 12,
          background: 'rgba(10, 16, 29, 0.82)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(148, 163, 184, 0.18)',
          borderRadius: 8,
          padding: '6px 9px',
          zIndex: 10,
          fontSize: '10.5px',
          color: '#cbd5e1',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 9, height: 9, borderRadius: 2, background: 'rgba(251,191,36,0.45)', border: '1px solid #fbbf24' }} />
          <span>Toll zone (below 60th St)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#fbbf24' }} />
          <span>Toll cameras ({fmtMoney(netCongestionToll(selectedEntryPoint, yearData.tollRate))} here)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: '#38bdf8' }} />
          <span>{viewMode === 'debt' ? 'Project share of $15B borrowed' : 'Project share of borrowed spending'}</span>
        </div>
        {showReachRing && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', border: `2px solid ${selectedPeer.color}` }} />
            <span>{selectedPeer.milesFor15B} mi vs NYC 3.5 mi for $15B</span>
          </div>
        )}
      </div>

      {/* Hover Tooltip */}
      {hoverInfo && (
        <div
          style={{
            position: 'absolute',
            left: Math.min(hoverInfo.x + 14, (mapContainerRef.current?.clientWidth ?? 600) - 250),
            top: Math.max(12, hoverInfo.y - 14),
            pointerEvents: 'none',
            zIndex: 25,
            background: 'rgba(7, 11, 18, 0.94)',
            border: '1px solid rgba(251, 191, 36, 0.35)',
            borderRadius: 8,
            padding: '8px 10px',
            maxWidth: 245,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55)',
          }}
        >
          {hoverInfo.badge && (
            <div
              className="font-mono-num"
              style={{
                fontSize: '9.5px',
                fontWeight: 800,
                color: '#fbbf24',
                letterSpacing: '0.05em',
                marginBottom: 2,
              }}
            >
              {hoverInfo.badge}
            </div>
          )}
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#f8fafc' }}>
            {hoverInfo.title}
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: 2, lineHeight: 1.35 }}>
            {hoverInfo.subtitle}
          </div>
          {hoverInfo.hint && (
            <div style={{ fontSize: '10px', color: '#38bdf8', marginTop: 4, fontWeight: 600 }}>
              {hoverInfo.hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

function hudBtnStyle(active: boolean, accent?: string): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 9px',
    borderRadius: 7,
    border: active
      ? `1px solid ${accent ?? '#38bdf8'}`
      : '1px solid rgba(148, 163, 184, 0.22)',
    background: active
      ? `${accent ?? '#38bdf8'}26`
      : 'rgba(10, 16, 29, 0.86)',
    backdropFilter: 'blur(8px)',
    color: active ? '#f8fafc' : '#cbd5e1',
    fontSize: '11px',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.35)',
  };
}
