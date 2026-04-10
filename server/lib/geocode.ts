/**
 * Geocode a city/location name to coordinates (e.g. for map markers).
 * Uses OpenStreetMap Nominatim (free, no API key). One result = city-level point.
 * See https://operations.osmfoundation.org/policies/nominatim/ for usage policy.
 */

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org/search";
const USER_AGENT = "Earthsong-SayHello/1.0 (contact@earthsong.example)";

export interface GeocodeResult {
  lat: number;
  lon: number;
  displayName?: string;
}

/**
 * Resolve a place name (e.g. "Victoria, BC, Canada") to a single lat/lng.
 * Returns null if not found or on error. Rate-limit friendly (1 req/sec).
 */
export async function geocodePlace(query: string): Promise<GeocodeResult | null> {
  const trimmed = query?.trim();
  if (!trimmed) return null;

  const params = new URLSearchParams({
    q: trimmed,
    format: "json",
    limit: "1",
    addressdetails: "0",
  });

  try {
    const res = await fetch(`${NOMINATIM_BASE}?${params.toString()}`, {
      headers: { "User-Agent": USER_AGENT },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ lat: string; lon: string; display_name?: string }>;
    const first = data?.[0];
    if (!first?.lat || !first?.lon) return null;
    const lat = parseFloat(first.lat);
    const lon = parseFloat(first.lon);
    if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
    return { lat, lon, displayName: first.display_name };
  } catch {
    return null;
  }
}
