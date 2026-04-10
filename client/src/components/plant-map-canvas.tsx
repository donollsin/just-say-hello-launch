import { Map, Marker } from "pigeon-maps";
import { Leaf } from "lucide-react";

/**
 * Pigeon-maps defaults to tile.openstreetmap.org. OSM’s CDN often returns 403
 * (“Referer required”) for SPA/PWA img requests. Carto’s OSM-derived tiles are
 * a standard alternative; keep attribution below.
 * @see https://wiki.openstreetmap.org/wiki/Blocked_tile_usage
 */
function cartoLightBasemap(x: number, y: number, z: number): string {
  const s = "abcd"[(x + y + z) % 4];
  return `https://${s}.basemaps.cartocdn.com/light_all/${z}/${x}/${y}.png`;
}

export interface MapMarker {
  id: number;
  latitude: number;
  longitude: number;
  displayLat?: number;
  displayLng?: number;
  plantName?: string;
  locationName?: string;
}

interface PlantMapCanvasProps<T extends MapMarker = MapMarker> {
  center: [number, number];
  zoom: number;
  markers: T[];
  onMarkerClick?: (marker: T) => void;
  onMarkerHoverStart?: (marker: T) => void;
  onMarkerHoverEnd?: () => void;
  isGroupView?: boolean;
}

/**
 * Renders pigeon-maps Map with plant markers. Isolated so import/props errors don’t break the page.
 * Ensures pigeon-maps always receives defined props to avoid "defaultZoom" crashes on some devices.
 */
export function PlantMapCanvas<T extends MapMarker = MapMarker>({
  center,
  zoom,
  markers,
  onMarkerClick,
  onMarkerHoverStart,
  onMarkerHoverEnd,
  isGroupView = false,
}: PlantMapCanvasProps<T>) {
  const safeCenter: [number, number] =
    Array.isArray(center) && center.length >= 2 && Number.isFinite(center[0]) && Number.isFinite(center[1])
      ? [center[0], center[1]]
      : [20, 0];
  const safeZoom =
    typeof zoom === "number" && Number.isFinite(zoom) && zoom >= 1 && zoom <= 18 ? zoom : 2;

  const markerColor = isGroupView ? "#2563eb" : "#166534";

  return (
    <Map
      height={500}
      center={safeCenter}
      zoom={safeZoom}
      defaultCenter={[20, 0]}
      defaultZoom={2}
      minZoom={1}
      maxZoom={18}
      provider={cartoLightBasemap}
      attribution={
        <span className="text-[10px] text-foreground/80">
          ©{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            className="underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            OpenStreetMap
          </a>{" "}
          contributors ©{" "}
          <a
            href="https://carto.com/attributions"
            className="underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            CARTO
          </a>
        </span>
      }
    >
      {markers.map((marker) => {
        const lat = marker.displayLat ?? marker.latitude;
        const lng = marker.displayLng ?? marker.longitude;
        const tip = `${marker.plantName || "Plant"} — ${marker.locationName || ""}`;
        return (
        <Marker
          key={marker.id}
          anchor={[lat, lng]}
          width={40}
          height={40}
          color={markerColor}
          onClick={() => onMarkerClick?.(marker)}
          style={{ pointerEvents: "auto", zIndex: 10, cursor: "pointer" }}
        >
          <div
            className="flex items-center justify-center w-full h-full rounded-full border-2 border-white shadow-md"
            style={{ backgroundColor: markerColor }}
            title={tip}
            onMouseEnter={() => onMarkerHoverStart?.(marker)}
            onMouseLeave={() => onMarkerHoverEnd?.()}
            aria-hidden
          >
            <Leaf className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
        </Marker>
      );
      })}
    </Map>
  );
}
