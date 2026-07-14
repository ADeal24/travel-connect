/** Offset stable (~500 m) pour flouter la position sur la carte. */
export function getBlurredCoordinates(
  cityLat: number,
  cityLng: number,
  userId: string,
): { lat: number; lng: number } {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash << 5) - hash + userId.charCodeAt(i);
    hash |= 0;
  }

  const latOffset = ((hash % 1000) / 1000 - 0.5) * 0.008;
  const lngOffset = (((hash >> 10) % 1000) / 1000 - 0.5) * 0.008;

  return {
    lat: cityLat + latOffset,
    lng: cityLng + lngOffset,
  };
}
