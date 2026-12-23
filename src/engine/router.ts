/**
 * محرك إيجاد الطريق بدون إنترنت (Offline Dijkstra Routing Engine).
 * يدمج شبكة المترو (الخطوط 1، 2، 3 بفرعيها) مع خطوط الميكروباص والأتوبيس وBRT وLRT
 * مع دعم المناطق والكلمات المفتاحية للبحث السريع.
 */

import { METRO_LINES, METRO_STATIONS, MetroLineId } from '../data/metro';
import {
  CairoZone,
  HUB_LOCATIONS,
  SURFACE_ROUTES,
  TransitMode,
} from '../data/transitRoutes';
import { calculateMetroFare, MetroFareTier } from '../data/fares';

export type PlaceType = 'metro' | 'hub';

export interface SearchPlace {
  id: string;
  name: string;
  area: string;
  zone: CairoZone | 'metro';
  lat: number;
  lng: number;
  kind: PlaceType;
  badge: string;
  metroLines?: MetroLineId[];
  note?: string;
  keywords: string[];
}

export interface RouteLeg {
  type: 'metro' | TransitMode | 'walk';
  label: string;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  stops?: number;
  stationNames?: string[];
  lineId?: MetroLineId;
  lineColor?: string;
  lineCode?: string;
  fareEgp: number;
  durationMin: number;
  note?: string;
}

export interface RouteResult {
  id: string;
  strategy: 'cheapest' | 'fastest';
  legs: RouteLeg[];
  totalFareEgp: number;
  totalDurationMin: number;
  transfers: number;
  summary: string;
}

interface Edge {
  to: string;
  kind: 'metro' | TransitMode | 'walk';
  durationMin: number;
  fareEgp: number;
  lineId?: MetroLineId;
  lineCode?: string;
  routeName?: string;
  note?: string;
}

const ALL_PLACES_CACHE: SearchPlace[] = (() => {
  const list: SearchPlace[] = [];
  for (const s of Object.values(METRO_STATIONS)) {
    list.push({
      id: `m:${s.id}`,
      name: s.name,
      area: s.area,
      zone: 'metro',
      lat: s.lat,
      lng: s.lng,
      kind: 'metro',
      badge: s.isInterchange
        ? 'تبادلية'
        : `مترو ${s.lines.map((l) => METRO_LINES[l].shortName).join(' • ')}`,
      metroLines: s.lines,
      note: s.note,
      keywords: [s.name, s.area, s.note ?? '', 'مترو'].filter(Boolean),
    });
  }
  for (const h of Object.values(HUB_LOCATIONS)) {
    list.push({
      id: `h:${h.id}`,
      name: h.name,
      area: h.area,
      zone: h.zone,
      lat: h.lat,
      lng: h.lng,
      kind: 'hub',
      badge: h.type === 'hub' ? 'موقف رئيسي' : 'منطقة / معلم',
      note: h.note,
      keywords: [h.name, h.area, ...(h.keywords ?? [])],
    });
  }
  return list;
})();

export function getAllPlaces(): SearchPlace[] {
  return ALL_PLACES_CACHE;
}

export function getPlaceName(nodeId: string): string {
  if (nodeId.startsWith('m:')) {
    return METRO_STATIONS[nodeId.slice(2)]?.name ?? nodeId;
  }
  if (nodeId.startsWith('h:')) {
    return HUB_LOCATIONS[nodeId.slice(2)]?.name ?? nodeId;
  }
  return nodeId;
}

export function searchPlaces(
  query: string,
  zoneFilter: 'all' | 'metro' | CairoZone = 'all'
): SearchPlace[] {
  const q = query.trim().toLowerCase();
  return ALL_PLACES_CACHE.filter((p) => {
    if (zoneFilter === 'metro' && p.kind !== 'metro') return false;
    if (zoneFilter !== 'all' && zoneFilter !== 'metro' && p.zone !== zoneFilter) {
      return false;
    }
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.area.toLowerCase().includes(q) ||
      p.badge.toLowerCase().includes(q) ||
      p.keywords.some((kw) => kw.toLowerCase().includes(q))
    );
  });
}

function buildGraph(customFares?: Record<string, number>): Map<string, Edge[]> {
  const adj = new Map<string, Edge[]>();
  const addEdge = (from: string, edge: Edge) => {
    const arr = adj.get(from) ?? [];
    arr.push(edge);
    adj.set(from, arr);
  };

  // Metro line edges (2.5 min per stop average)
  const addChain = (lineId: MetroLineId, ids: string[]) => {
    for (let i = 0; i < ids.length - 1; i++) {
      const a = `m:${ids[i]}`;
      const b = `m:${ids[i + 1]}`;
      addEdge(a, { to: b, kind: 'metro', durationMin: 2.5, fareEgp: 0, lineId });
      addEdge(b, { to: a, kind: 'metro', durationMin: 2.5, fareEgp: 0, lineId });
    }
  };

  for (const line of Object.values(METRO_LINES)) {
    addChain(line.id, line.stationIds);
    if (line.branches) {
      for (const br of line.branches) {
        addChain(line.id, [br.junctionId, ...br.stationIds]);
      }
    }
  }

  // Walking links between metro stations and adjacent hubs
  for (const hub of Object.values(HUB_LOCATIONS)) {
    if (hub.linkedMetroId) {
      const hNode = `h:${hub.id}`;
      const mNode = `m:${hub.linkedMetroId}`;
      const walkNote = hub.note ?? 'مشي قصير بين المترو والموقف';
      addEdge(hNode, { to: mNode, kind: 'walk', durationMin: 4, fareEgp: 0, note: walkNote });
      addEdge(mNode, { to: hNode, kind: 'walk', durationMin: 4, fareEgp: 0, note: walkNote });
    }
  }

  // Surface transit routes
  for (const r of SURFACE_ROUTES) {
    const fare = customFares?.[r.id] ?? r.fareEgp;
    const fromNode = `h:${r.fromId}`;
    const toNode = `h:${r.toId}`;
    addEdge(fromNode, {
      to: toNode,
      kind: r.mode,
      durationMin: r.durationMin,
      fareEgp: fare,
      lineCode: r.lineCode,
      routeName: r.name,
      note: r.pickupNote,
    });
    if (r.bidirectional !== false) {
      addEdge(toNode, {
        to: fromNode,
        kind: r.mode,
        durationMin: r.durationMin,
        fareEgp: fare,
        lineCode: r.lineCode,
        routeName: r.name,
        note: r.pickupNote,
      });
    }
  }

  return adj;
}

interface State {
  node: string;
  cost: number;
  inMetro: boolean;
  lastLine?: MetroLineId;
  metroStops: number;
  path: { from: string; edge: Edge }[];
}

function dijkstra(
  fromId: string,
  toId: string,
  strategy: 'cheapest' | 'fastest',
  tiers?: MetroFareTier[],
  customFares?: Record<string, number>
): RouteResult | null {
  if (fromId === toId) return null;
  const graph = buildGraph(customFares);
  if (!graph.has(fromId) || !graph.has(toId)) return null;

  const dist = new Map<string, number>();
  const pq: State[] = [
    { node: fromId, cost: 0, inMetro: false, metroStops: 0, path: [] },
  ];

  let best: State | null = null;
  let iterations = 0;

  while (pq.length > 0 && iterations < 8000) {
    iterations++;
    pq.sort((a, b) => a.cost - b.cost);
    const cur = pq.shift()!;

    const stateKey = `${cur.node}|${cur.lastLine ?? ''}|${cur.inMetro ? 1 : 0}`;
    const prevBest = dist.get(stateKey);
    if (prevBest !== undefined && prevBest <= cur.cost) continue;
    dist.set(stateKey, cur.cost);

    if (cur.node === toId) {
      best = cur;
      break;
    }

    const edges = graph.get(cur.node) ?? [];
    for (const edge of edges) {
      const nextInMetro = edge.kind === 'metro';
      const nextMetroStops = nextInMetro ? cur.metroStops + 1 : 0;
      let stepCost = 0;

      if (edge.kind === 'metro') {
        const lineSwitchPenalty =
          cur.lastLine && cur.lastLine !== edge.lineId ? 1.5 : 0;
        const enterMetroFare = !cur.inMetro
          ? calculateMetroFare(1, { tiers }).price
          : 0;
        const marginalFare = cur.inMetro
          ? calculateMetroFare(nextMetroStops, { tiers }).price -
            calculateMetroFare(cur.metroStops, { tiers }).price
          : enterMetroFare;

        stepCost =
          strategy === 'cheapest'
            ? marginalFare * 10 + edge.durationMin * 0.2 + lineSwitchPenalty
            : edge.durationMin + lineSwitchPenalty + marginalFare * 0.02;
      } else if (edge.kind === 'walk') {
        stepCost =
          strategy === 'cheapest' ? edge.durationMin * 0.4 : edge.durationMin;
      } else {
        stepCost =
          strategy === 'cheapest'
            ? edge.fareEgp * 10 + edge.durationMin * 0.2 + 2
            : edge.durationMin + edge.fareEgp * 0.02 + 1;
      }

      pq.push({
        node: edge.to,
        cost: cur.cost + stepCost,
        inMetro: nextInMetro,
        lastLine: edge.kind === 'metro' ? edge.lineId : undefined,
        metroStops: nextMetroStops,
        path: [...cur.path, { from: cur.node, edge }],
      });
    }
  }

  if (!best) return null;

  const legs: RouteLeg[] = [];
  let metroTicketRunStops = 0;
  let metroRunStartIdx: number | null = null;

  const finalizeMetroTicketFare = (endIdx: number) => {
    if (metroRunStartIdx === null || metroTicketRunStops <= 0) return;
    const totalFare = calculateMetroFare(metroTicketRunStops, { tiers }).price;
    legs[metroRunStartIdx].fareEgp = totalFare;
    legs[metroRunStartIdx].note =
      legs[metroRunStartIdx].note ??
      `تذكرة مترو واحدة (${metroTicketRunStops} محطة): ${totalFare} ج.م`;
    if (endIdx > metroRunStartIdx) {
      for (let k = metroRunStartIdx + 1; k <= endIdx; k++) {
        if (legs[k].type === 'metro') {
          legs[k].fareEgp = 0;
          legs[k].note = 'نفس تذكرة المترو (تبديل مجاني داخل المحطة)';
        }
      }
    }
    metroRunStartIdx = null;
    metroTicketRunStops = 0;
  };

  for (const step of best.path) {
    const { from, edge } = step;
    if (edge.kind === 'metro' && edge.lineId) {
      const line = METRO_LINES[edge.lineId];
      const prev = legs[legs.length - 1];
      if (prev && prev.type === 'metro' && prev.lineId === edge.lineId) {
        prev.toId = edge.to;
        prev.toName = getPlaceName(edge.to);
        prev.stops = (prev.stops ?? 0) + 1;
        prev.durationMin += edge.durationMin;
        prev.stationNames?.push(getPlaceName(edge.to));
      } else {
        const legIdx = legs.length;
        if (metroRunStartIdx === null) metroRunStartIdx = legIdx;
        legs.push({
          type: 'metro',
          label: `مترو ${line.shortName}`,
          fromId: from,
          fromName: getPlaceName(from),
          toId: edge.to,
          toName: getPlaceName(edge.to),
          stops: 1,
          stationNames: [getPlaceName(from), getPlaceName(edge.to)],
          lineId: edge.lineId,
          lineColor: line.color,
          fareEgp: 0,
          durationMin: edge.durationMin,
        });
      }
      metroTicketRunStops++;
    } else {
      finalizeMetroTicketFare(legs.length - 1);
      if (edge.kind === 'walk') {
        legs.push({
          type: 'walk',
          label: 'مشي قصير',
          fromId: from,
          fromName: getPlaceName(from),
          toId: edge.to,
          toName: getPlaceName(edge.to),
          fareEgp: 0,
          durationMin: edge.durationMin,
          note: edge.note,
        });
      } else {
        const modeLabel =
          edge.kind === 'microbus'
            ? 'ميكروباص'
            : edge.kind === 'bus'
            ? edge.lineCode ?? 'أتوبيس'
            : edge.kind === 'brt'
            ? 'أتوبيس سريع BRT'
            : edge.kind === 'train'
            ? 'قطار'
            : 'القطار الكهربائي LRT';
        legs.push({
          type: edge.kind,
          label: modeLabel,
          fromId: from,
          fromName: getPlaceName(from),
          toId: edge.to,
          toName: getPlaceName(edge.to),
          lineCode: edge.lineCode,
          fareEgp: edge.fareEgp,
          durationMin: edge.durationMin,
          note: edge.note,
        });
      }
    }
  }
  finalizeMetroTicketFare(legs.length - 1);

  const totalFareEgp = legs.reduce((sum, l) => sum + l.fareEgp, 0);
  const totalDurationMin = Math.round(
    legs.reduce((sum, l) => sum + l.durationMin, 0)
  );
  const rideLegs = legs.filter((l) => l.type !== 'walk');
  const transfers = Math.max(0, rideLegs.length - 1);

  return {
    id: `${strategy}_${fromId}_${toId}`,
    strategy,
    legs,
    totalFareEgp,
    totalDurationMin,
    transfers,
    summary: rideLegs.map((l) => l.label).join(' ← '),
  };
}

export function findRoutes(
  fromId: string,
  toId: string,
  options?: { tiers?: MetroFareTier[]; customFares?: Record<string, number> }
): RouteResult[] {
  const cheapest = dijkstra(fromId, toId, 'cheapest', options?.tiers, options?.customFares);
  const fastest = dijkstra(fromId, toId, 'fastest', options?.tiers, options?.customFares);
  const results: RouteResult[] = [];
  if (cheapest) results.push(cheapest);
  if (fastest) {
    const sameRoute =
      cheapest &&
      cheapest.legs.map((l) => `${l.type}:${l.toId}`).join('|') ===
        fastest.legs.map((l) => `${l.type}:${l.toId}`).join('|');
    const dominated =
      cheapest &&
      fastest.totalDurationMin >= cheapest.totalDurationMin &&
      fastest.totalFareEgp >= cheapest.totalFareEgp;
    if (!sameRoute && !dominated) results.push(fastest);
  }
  return results;
}

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestPlaces(lat: number, lng: number, limit = 5) {
  return ALL_PLACES_CACHE.map((place) => ({
    place,
    km: distanceKm(lat, lng, place.lat, place.lng),
  }))
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);
}
