import React, { useEffect } from "react";
import { divIcon } from "leaflet";
import { Link } from "react-router-dom";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
function parkingIcon(parking) {
  const capacity = Number(parking.capacity ?? parking.parkingSpots?.length ?? parking.spaces ?? 0);
  const available = Number(parking.spaces ?? 0);
  const status = available === 0 ? "full" : available / Math.max(capacity, 1) <= 0.25 ? "almost-full" : "many";
  const hourlyRate = Number(parking.hourlyRate);
  const rateLabel = Number.isFinite(hourlyRate) ? `€${hourlyRate.toFixed(2)}` : "—";
  return divIcon({
    className: "parking-pin-container",
    html: `<span class="parking-pin parking-pin--${status}"><span class="parking-pin__rate">${rateLabel}</span></span>`,
    iconSize: [58, 68],
    iconAnchor: [29, 62],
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

function FitParkingBounds({ facilities }) {
  const map = useMap();

  useEffect(() => {
    const coordinates = facilities
      .filter((facility) => Number.isFinite(Number(facility.latitude)) && Number.isFinite(Number(facility.longitude)))
      .map((facility) => [Number(facility.latitude), Number(facility.longitude)]);

    if (coordinates.length === 0) return;
    if (coordinates.length === 1) {
      map.setView(coordinates[0], 16, { animate: false });
      return;
    }

    map.fitBounds(coordinates, { padding: [60, 60], maxZoom: 16, animate: false });
  }, [facilities, map]);

  return null;
}

export function ParkingMap({ facilities, searchParams = "" }) {
  return (
    <MapContainer
      center={[37.9751, 23.7319]}
      zoom={15}
      scrollWheelZoom
      className="h-full min-h-screen w-full"
    >
      <FitParkingBounds facilities={facilities} />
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
            {parking.spaces ? `${parking.spaces} spaces available` : "No spaces available"}
            {parking.hourlyRate != null && <><br />€{Number(parking.hourlyRate).toFixed(2)} per hour</>}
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
  const isAlmostFull = isAvailable && parking.spaces / Math.max(parking.capacity ?? parking.spaces, 1) <= 0.25;
  return (
    <article className="rounded-2xl border border-[#e7e9ee] bg-white p-5 shadow-sm">
      {parking.imageUrl ? <img src={parking.imageUrl} alt={`${parking.name} parking facility`} className="mb-4 h-36 w-full rounded-xl object-cover" /> : null}
      <div className="min-w-0">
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
                !isAvailable ? "bg-red-50 text-red-700" : isAlmostFull ? "bg-orange-50 text-orange-700" : "bg-green-50 text-green-700"
              }`}
            >
              {!isAvailable ? "FULL" : isAlmostFull ? `${parking.spaces} spaces available · Almost full` : `${parking.spaces} spaces available`}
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
    </article>
  );
}

export function PaymentSuccess() {
  return (
    <main>
      <h1>Payment submitted</h1>
      <p>
        Your payment was submitted. Your reservation will be confirmed after
        Stripe notifies the server.
      </p>

      <Link to="/reservations">
        View my reservations
      </Link>
    </main>
  );
}



export function PaymentFailure() {
  return (
    <main>
      <h1>Payment was not completed</h1>
      <p>You can return to your reservations and try again.</p>

      <Link to="/reservations">
        Back to reservations
      </Link>
    </main>
  );
}


