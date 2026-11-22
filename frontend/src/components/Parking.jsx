import React from "react";
import { divIcon } from "leaflet";
import { Link } from "react-router-dom";
import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from "react-leaflet";
function parkingIcon(parking) {
  return divIcon({
    className: "parking-pin-container",
    html: `<span class="parking-pin ${
      parking.spaces ? "parking-pin--available" : "parking-pin--full"
    }">${parking.id}</span>`,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
  });
}

export function LocationPicker({ position, onPick }) {
  useMapEvents({
    click(event) {
      onPick({ latitude: event.latlng.lat.toFixed(6), longitude: event.latlng.lng.toFixed(6) });
    },
  });
  return position ? <Marker position={[Number(position.latitude), Number(position.longitude)]} /> : null;
}

export function ParkingMap({ facilities, searchParams = "" }) {
  return (
    <MapContainer
      center={[37.9751, 23.7319]}
      zoom={15}
      scrollWheelZoom
      className="h-[520px] w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {facilities.map((parking) => (
        <Marker
          key={parking.id}
          position={[parking.latitude, parking.longitude]}
          icon={parkingIcon(parking)}
        >
          <Popup>
            <strong>{parking.name}</strong>
            <br />
            {parking.areaName}
            <br />
            {parking.spaces ? `${parking.spaces} spaces available` : "Full"}
            <br />
            <Link className="font-bold text-[#e46738]" to={`/facilities/${parking.id}${searchParams}`}>
              View facility details →
            </Link>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

export function ParkingCard({ parking }) {
  const isAvailable = parking.spaces > 0;
  return (
    <article className="rounded-2xl border border-[#e7e9ee] bg-white p-5 shadow-sm">
      <div className="flex gap-4">
        <span
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${
            isAvailable ? "bg-[#f27d4b]" : "bg-[#667085]"
          }`}
        >
          {parking.id}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-[#172033]">
                {parking.name}
              </h3>
              <p className="mt-1 text-sm text-[#667085]">{parking.address}</p>
            </div>
            <strong className="whitespace-nowrap text-sm">
              {parking.price}
            </strong>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                isAvailable
                  ? "bg-green-50 text-green-700"
                  : "bg-[#eef0f3] text-[#667085]"
              }`}
            >
              {isAvailable ? `${parking.spaces} spaces available` : "FULL"}
            </span>
            <button
              disabled={!isAvailable}
              className="text-sm font-bold text-[#e46738] disabled:text-[#98a2b3]"
            >
              {isAvailable ? "View spaces" : "Unavailable"}
            </button>
              <Link to={`/facilities/${parking.id}?date=${parking.date ?? ""}&from=${parking.from ?? "09:00"}&to=${parking.to ?? "12:00"}`} className="text-sm font-bold text-[#e46738]">
              View details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}


