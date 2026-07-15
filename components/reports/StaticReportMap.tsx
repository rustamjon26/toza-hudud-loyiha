"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { uz } from "@/lib/i18n/uz";

type Props = {
  lat: number;
  lng: number;
  address?: string | null;
  mapHref?: string;
};

export function StaticReportMap({ lat, lng, address, mapHref }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      touchZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    const icon = L.divIcon({
      className: "",
      html: `<div style="width:28px;height:28px;border-radius:9999px;background:#006030;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.25)"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    L.marker([lat, lng], { icon, interactive: false }).addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng]);

  const href = mapHref ?? `/map?lat=${lat}&lng=${lng}`;

  return (
    <div className="overflow-hidden rounded-xl border border-outline-variant/20 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-outline-variant/10 p-4">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">location_on</span>
          <span className="text-body-md font-semibold">
            {address ?? `${lat.toFixed(5)}, ${lng.toFixed(5)}`}
          </span>
        </div>
      </div>
      <div className="relative aspect-video">
        <div ref={containerRef} className="absolute inset-0 z-0" />
        <div className="pointer-events-none absolute inset-0 z-10 bg-black/5" />
        <a
          href={href}
          className="absolute bottom-4 right-4 z-20 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-label-md font-semibold text-primary shadow-md hover:bg-surface-container"
        >
          <span className="material-symbols-outlined text-[18px]">open_in_new</span>
          {uz.reportDetail.openOnMap}
        </a>
      </div>
    </div>
  );
}
