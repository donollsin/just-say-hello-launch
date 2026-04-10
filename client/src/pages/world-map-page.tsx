import WorldMap from "@/pages/world-map";
import { MapErrorBoundary } from "@/components/map-error-boundary";

/**
 * Wraps the map route so render errors don’t blank the whole app without recovery.
 */
export default function WorldMapPage() {
  return (
    <MapErrorBoundary fallbackTitle="The map page couldn’t load on this device.">
      <WorldMap />
    </MapErrorBoundary>
  );
}
