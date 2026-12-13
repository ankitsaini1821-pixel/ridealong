// Place search for "From / To / Pickup / Drop": free OpenStreetMap search (Photon), India only,
// results near the user first. Each result → {label, sub, lat, lng, city}.
import {CITY_NAMES, cityKey} from './nearby.js';

const API = 'https://photon.komoot.io';
const INDIA_BBOX = '68.1,6.5,97.5,35.7';
let bias = null; // {lat,lng} — last known position of the user
export function setBias(p) { if (p && isFinite(p.lat)) bias = {lat: +p.lat, lng: +p.lng}; }
export function getBias() { return bias; }

const known = new Map(CITY_NAMES.map(c => [cityKey(c), c]));
// map an OSM result to one of our ride cities (Gurgaon → Gurugram, New Delhi → Delhi …)
export function cityFor(props = {}) {
  const tries = [props.city, props.county, props.district, props.state_district, props.name, props.state];
  for (const t of tries) { if (!t) continue; const k = cityKey(t); if (known.has(k)) return known.get(k); }
  for (const t of tries) { if (!t) continue; for (const [k, c] of known) if (cityKey(t).includes(k) || k.includes(cityKey(t))) return c; }
  return props.city || props.county || props.district || props.state || props.name || '';
}
const ICON = {aeroway: '✈️', railway: '🚉', public_transport: '🚇', amenity: '📍', shop: '🛍️', tourism: '🏛️', highway: '🛣️', place: '🏙️', building: '🏢', leisure: '🌳', office: '🏢', boundary: '🗺️'};
function toPlace(f) {
  const p = f.properties || {}, [lng, lat] = f.geometry?.coordinates || [];
  const parts = [p.street && (p.housenumber ? p.housenumber + ' ' : '') + p.street, p.locality || p.district, p.city || p.county, p.state].filter(Boolean);
  const label = p.name || parts.shift() || cityFor(p);
  const sub = [...new Set(parts.filter(x => x !== label))].join(', ');
  const isCity = ['city', 'town', 'village', 'state', 'county', 'district'].includes(p.type) || p.osm_value === 'city' || p.osm_value === 'town';
  return {label, sub, lat, lng, city: cityFor(p), icon: isCity ? '🏙️' : ICON[p.osm_key] || '📍', type: p.type || p.osm_value || ''};
}
const cache = new Map();
export async function searchPlaces(q, {signal} = {}) {
  q = String(q || '').trim(); if (q.length < 2) return [];
  const key = q.toLowerCase() + '|' + (bias ? bias.lat.toFixed(2) + bias.lng.toFixed(2) : '');
  if (cache.has(key)) return cache.get(key);
  const u = new URL(API + '/api/');
  u.searchParams.set('q', q); u.searchParams.set('limit', '8'); u.searchParams.set('lang', 'en'); u.searchParams.set('bbox', INDIA_BBOX);
  if (bias) { u.searchParams.set('lat', bias.lat); u.searchParams.set('lon', bias.lng); u.searchParams.set('location_bias_scale', '0.4'); }
  const r = await fetch(u, {signal}); if (!r.ok) throw new Error('Place search is busy. Try again.');
  const seen = new Set(), out = [];
  for (const f of (await r.json()).features || []) { const p = toPlace(f); const k = p.label + '|' + p.sub; if (!seen.has(k) && isFinite(p.lat)) { seen.add(k); out.push(p); } }
  cache.set(key, out); return out;
}
export async function reversePlace(lat, lng, {signal} = {}) {
  const r = await fetch(`${API}/reverse?lat=${lat}&lon=${lng}&lang=en&limit=1`, {signal});
  if (!r.ok) throw new Error('Address lookup failed');
  const f = ((await r.json()).features || [])[0];
  if (!f) return {label: `${(+lat).toFixed(5)}, ${(+lng).toFixed(5)}`, sub: '', lat, lng, city: ''};
  const p = toPlace(f); return {...p, lat, lng};
}
