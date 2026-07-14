import type { NominatimResult } from './types';

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';

async function nominatimFetch(path: string): Promise<NominatimResult[]> {
  const response = await fetch(`${NOMINATIM_BASE}${path}`, {
    headers: {
      'User-Agent': 'TravelConnect/1.0',
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Impossible de contacter le service de géolocalisation');
  }

  return response.json();
}

export async function searchCities(query: string): Promise<NominatimResult[]> {
  if (query.trim().length < 2) return [];

  const params = new URLSearchParams({
    q: query,
    format: 'json',
    addressdetails: '1',
    limit: '8',
    featuretype: 'city',
  });

  const results = await nominatimFetch(`/search?${params.toString()}`);
  return results.filter((r) => {
    const type = r.osm_type;
    return type === 'relation' || type === 'node' || type === 'way';
  });
}

export async function reverseGeocode(lat: number, lng: number): Promise<NominatimResult | null> {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lng),
    format: 'json',
    addressdetails: '1',
    zoom: '10',
  });

  const response = await fetch(`${NOMINATIM_BASE}/reverse?${params.toString()}`, {
    headers: {
      'User-Agent': 'TravelConnect/1.0',
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Impossible de contacter le service de géolocalisation');
  }

  const result = (await response.json()) as NominatimResult;
  if (!result?.lat) return null;
  return result;
}

export function getCityName(result: NominatimResult): string {
  const addr = result.address;
  return (
    addr?.city ??
    addr?.town ??
    addr?.village ??
    addr?.municipality ??
    result.display_name.split(',')[0]
  );
}

export function getOsmId(result: NominatimResult): string {
  return `${result.osm_type}:${result.osm_id}`;
}
