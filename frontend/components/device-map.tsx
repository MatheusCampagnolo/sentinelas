"use client";

import { useEffect } from "react";
import L from "leaflet";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import { setWorkerUrl } from "maplibre-gl";
import { Circle, CircleMarker, MapContainer, Marker, Polyline, Popup, Tooltip, useMap, ZoomControl } from "react-leaflet";
import { currentStatus, Device, formatNumber, isStale } from "@/lib/devices";
import { MAINTENANCE_BASE, RouteResult, UserLocation } from "@/lib/routing";

if (typeof window !== "undefined") {
  setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());
}

const INITIAL_CENTER: [number, number] = [MAINTENANCE_BASE.lat, MAINTENANCE_BASE.long];

function MapController({
  focus,
  focusBase,
  focusLocation,
  userLocation,
  route,
}: {
  focus: Device | null;
  focusBase: boolean;
  focusLocation: boolean;
  userLocation: UserLocation | null;
  route: RouteResult | null;
}) {
  const map = useMap();
  const focusId = focus?.id_dispositivo;
  const focusLat = focus?.lat;
  const focusLong = focus?.long;
  const userLat = userLocation?.lat;
  const userLong = userLocation?.long;

  useEffect(() => {
    if (route?.positions.length) {
      map.fitBounds(route.positions, { padding: [35, 35] });
      return;
    }
    if (focusBase) {
      map.flyTo(INITIAL_CENTER, 16, { duration: 0.7 });
      return;
    }
    if (focusLocation && typeof userLat === "number" && typeof userLong === "number") {
      map.flyTo([userLat, userLong], 16, { duration: 0.7 });
      return;
    }
    if (typeof focusLat === "number" && typeof focusLong === "number") {
      map.flyTo([focusLat, focusLong], 16, { duration: 0.7 });
    }
  }, [map, focusId, focusLat, focusLong, focusBase, focusLocation, userLat, userLong, route]);

  return null;
}

function pinColor(status?: string | null) {
  if (status === "critico") return "#b64f4a";
  if (status === "atencao") return "#b27b27";
  if (status === "ok") return "#4d8061";
  return "#737e75";
}

function devicePin(status: string | null | undefined, selected: boolean) {
  const color = pinColor(status);
  const statusClass = status === "ok" ? "ok" : status === "atencao" ? "atencao" : status === "critico" ? "critico" : "sem-leitura";
  return L.divIcon({
    className: "device-pin-icon",
    html: `<span class="device-pin-dot device-pin-dot--${statusClass}${selected ? " device-pin-dot--selected" : ""}" style="--pin-color:${color}" aria-hidden="true"></span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    tooltipAnchor: [0, -16],
  });
}

function OpenFreeMapLayer() {
  const map = useMap();

  useEffect(() => {
    const layer = maplibreGL({
      style: "https://tiles.openfreemap.org/styles/positron",
      interactive: false,
      maxPitch: 0,
    });
    layer.addTo(map);
    return () => { layer.remove(); };
  }, [map]);

  return null;
}

export default function DeviceMap({
  devices,
  selected,
  focus,
  focusBase,
  focusLocation,
  userLocation,
  route,
  onSelect,
  onFocusBase,
}: {
  devices: Device[];
  selected: Device | null;
  focus: Device | null;
  focusBase: boolean;
  focusLocation: boolean;
  userLocation: UserLocation | null;
  route: RouteResult | null;
  onSelect: (device: Device) => void;
  onFocusBase: () => void;
}) {
  const mappedDevices = devices.filter(
    (device) => typeof device.lat === "number" && Number.isFinite(device.lat) && device.lat >= -90 && device.lat <= 90 &&
      typeof device.long === "number" && Number.isFinite(device.long) && device.long >= -180 && device.long <= 180,
  );

  return (
    <MapContainer center={INITIAL_CENTER} zoom={14} scrollWheelZoom zoomControl={false} className="map-light h-full min-h-0 w-full">
      <OpenFreeMapLayer />
      <ZoomControl position="bottomleft" />
      {route && route.positions.length > 1 && <>
        <Polyline positions={route.positions} pathOptions={{ color: "#fff", weight: 9, opacity: 0.9 }} />
        <Polyline positions={route.positions} pathOptions={{ color: "#5d8068", weight: 4, opacity: 0.95 }} />
      </>}

      <CircleMarker
        center={INITIAL_CENTER}
        radius={focusBase ? 11 : 9}
        pathOptions={{ color: "#fff", weight: 3, fillColor: focusBase ? "#496f58" : "#5d8068", fillOpacity: 1 }}
        eventHandlers={{ click: onFocusBase }}
      >
        <Tooltip direction="top" permanent>Base · UniMAX Campus I{focusBase ? " · origem selecionada" : ""}</Tooltip>
      </CircleMarker>

      {userLocation && <>
        {userLocation.accuracy > 0 && <Circle
          center={[userLocation.lat, userLocation.long]}
          radius={userLocation.accuracy}
          pathOptions={{ color: "#2563eb", weight: 1, fillColor: "#3b82f6", fillOpacity: 0.12 }}
        />}
        <CircleMarker
          center={[userLocation.lat, userLocation.long]}
          radius={8}
          pathOptions={{ color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }}
        >
          <Tooltip direction="top">Sua localização · precisão ±{Math.round(userLocation.accuracy)} m</Tooltip>
        </CircleMarker>
      </>}

      {mappedDevices.map((device) => {
        const isSelected = selected?.id_dispositivo === device.id_dispositivo;
        const status = currentStatus(device);
        const stale = isStale(device);
        return (
          <Marker
            key={device.id_dispositivo}
            position={[device.lat!, device.long!]}
            icon={devicePin(status, isSelected)}
            title={device.nome || device.id_dispositivo}
            riseOnHover
            eventHandlers={{ click: () => onSelect(device) }}
          >
            <Tooltip>{device.nome || device.id_dispositivo} · {status}</Tooltip>
            <Popup className="sentinelas-device-popup" closeButton>
              <div className="device-popup-card">
                <div className={`device-popup-status device-popup-status--${status}`}>
                  <span className="device-popup-status-dot" />{status === "ok" ? "Normal" : status === "atencao" ? "Atenção" : status === "critico" ? "Crítico" : "Sem leitura recente"}
                </div>
                {stale && <p className="device-popup-id">Valores referentes à última leitura, não ao estado atual.</p>}
                <h2>{device.nome || device.id_dispositivo}</h2>
                <p className="device-popup-id">{device.id_dispositivo} · {device.tipo || "tipo não informado"}</p>
                <dl>
                  <div><dt>{stale ? "Última ocupação" : "Ocupação"}</dt><dd>{formatNumber(device.nivel_ocupacao, "%")}</dd></div>
                  <div><dt>Bateria</dt><dd>{device.bateria == null ? "Não monitorada" : `${device.bateria}%`}</dd></div>
                </dl>
              </div>
            </Popup>
          </Marker>
        );
      })}

      <MapController focus={focus} focusBase={focusBase} focusLocation={focusLocation} userLocation={userLocation} route={route} />
    </MapContainer>
  );
}
