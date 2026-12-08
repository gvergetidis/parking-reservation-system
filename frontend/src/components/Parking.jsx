import React, { useEffect, useState } from "react";
import { divIcon } from "leaflet";
import { Link } from "react-router-dom";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { getReservations } from "../api";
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

export function ParkingMap({ facilities, searchParams = "", className = "h-full min-h-screen w-full" }) {
  return (
    <MapContainer
      center={[37.9751, 23.7319]}
      zoom={15}
      scrollWheelZoom
      className={className}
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
  const detailsUrl = `/facilities/${parking.id}?date=${parking.date ?? ""}&from=${parking.from ?? "09:00"}&to=${parking.to ?? "12:00"}`;
  return (
    <Link to={detailsUrl} aria-label={`View details for ${parking.name}`} className="group block rounded-2xl border border-[#dfe8f1] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#8bdfee] hover:shadow-lg hover:shadow-[#1677ff]/10 focus:outline-none focus:ring-4 focus:ring-[#22c7e8]/20">
      {parking.imageUrl ? <img src={parking.imageUrl} alt={`${parking.name} parking facility`} className="mb-4 h-36 w-full rounded-xl object-cover" /> : null}
      <div className="min-w-0">
          <div className="flex justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-[#10233f] group-hover:text-[#1677ff]">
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
                !isAvailable ? "bg-red-50 text-red-700" : isAlmostFull ? "bg-amber-50 text-amber-700" : "bg-[#e8f8fc] text-[#087f9d]"
              }`}
            >
              {!isAvailable ? "FULL" : isAlmostFull ? `${parking.spaces} spaces available · Almost full` : `${parking.spaces} spaces available`}
            </span>
          </div>
        </div>
    </Link>
  );
}

export function PaymentSuccess() {
  const searchParams = new URLSearchParams(window.location.search);
  const reservationId = searchParams.get("reservationId") || searchParams.get("reservation_id");
  const sessionId = searchParams.get("session_id");
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReservations()
      .then((items) => {
        const reservations = Array.isArray(items) ? items : [];
        const match = reservationId
          ? reservations.find((item) => String(item.id) === String(reservationId))
          : reservations[0];
        setReservation(match ?? null);
      })
      .catch(() => setReservation(null))
      .finally(() => setLoading(false));
  }, [reservationId]);

  const formatDateTime = (value) => value
    ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))
    : "—";
  const amount = reservation?.totalPrice == null ? "—" : `€${Number(reservation.totalPrice).toFixed(2)}`;

  return (
    <main className="min-h-screen bg-[#f3f8fc] px-5 py-10 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="text-center payment-success"><style>{`.payment-success > div:first-of-type,.payment-failure > div:first-of-type{color:transparent!important;background-color:#e8f8fc!important;background-repeat:no-repeat;background-position:center;background-size:48px 48px}.payment-success > div:first-of-type{background-image:url('/icons/car-certification-svgrepo-com.svg')}.payment-failure > div:first-of-type{background-image:url('/icons/car-allert-svgrepo-com.svg')}`}</style>
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#e7f7ee] text-3xl text-[#16834b] shadow-sm">✓</div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#1677ff]">Payment complete</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#10233f] sm:text-5xl">Thank you for your reservation</h1>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-[#667085]">Your payment was received successfully. We’ve saved your parking reservation and sent the details to your account.</p>
        </div>

        <section className="mt-10 overflow-hidden rounded-3xl border border-[#e7e9ee] bg-white shadow-[0_18px_50px_rgba(23,32,51,0.08)]">
          <div className="flex flex-col gap-3 border-b border-[#eef0f3] px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#98a2b3]">Reservation details</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#172033]">{reservation?.facilityName || "Your parking reservation"}</h2>
            </div>
            <span className="w-fit rounded-full bg-[#e7f7ee] px-3 py-1.5 text-sm font-bold text-[#16834b]">{reservation?.reservationStatus?.replaceAll("_", " ") || "Payment received"}</span>
          </div>

          <div className="grid gap-6 px-6 py-7 sm:grid-cols-2 sm:px-8">
            <Detail label="Reservation number" value={reservation?.id ? `#${reservation.id}` : reservationId ? `#${reservationId}` : "Available in My reservations"} />
            <Detail label="Amount paid" value={amount} valueClass="text-xl font-bold text-[#172033]" />
            <Detail label="Start" value={loading ? "Loading…" : formatDateTime(reservation?.startDateTime)} />
            <Detail label="End" value={loading ? "Loading…" : formatDateTime(reservation?.endDateTime)} />
            <Detail label="Payment status" value="Paid" valueClass="text-[#16834b]" />
            <Detail label="Payment method" value="Secure card payment" />
          </div>

          {sessionId && <div className="mx-6 mb-7 rounded-2xl bg-[#f8fafc] px-4 py-3 text-xs text-[#667085] sm:mx-8">Payment reference: <span className="font-semibold text-[#344054]">{sessionId}</span></div>}
        </section>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/reservations" className="rounded-xl bg-[#1677ff] px-6 py-3 text-center text-sm font-bold text-white shadow-lg shadow-[#1677ff]/20 transition hover:bg-[#0d5ed1]">View my reservations</Link>
          <Link to="/dashboard" className="rounded-xl border border-[#d8dde6] bg-white px-6 py-3 text-center text-sm font-bold text-[#344054] transition hover:border-[#f27d4b] hover:text-[#e46738]">Back to dashboard</Link>
        </div>
      </div>
    </main>
  );
}

function Detail({ label, value, valueClass = "text-[#344054]" }) {
  return <div><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#98a2b3]">{label}</p><p className={`mt-2 text-sm ${valueClass}`}>{value}</p></div>;
}



export function PaymentFailure() {
  return (
    <main className="min-h-screen bg-[#f3f8fc] px-5 py-10 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="text-center payment-failure">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#fff1eb] text-3xl text-[#c6532b] shadow-sm">!</div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#1677ff]">Payment not completed</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#10233f] sm:text-5xl">Your reservation is still waiting</h1>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-[#667085]">We couldn’t complete the payment this time. Your reservation may still be held, so you can return to your reservations and try again with a new payment.</p>
        </div>
        <section className="mt-10 overflow-hidden rounded-3xl border border-[#e7e9ee] bg-white p-6 shadow-[0_18px_50px_rgba(23,32,51,0.08)] sm:p-8">
          <div className="flex gap-4 rounded-2xl bg-[#fff8f4] p-5"><div className="mt-0.5 text-xl text-[#e46738]">↻</div><div><h2 className="font-display text-xl font-bold text-[#172033]">No charge was made</h2><p className="mt-2 text-sm leading-6 text-[#667085]">Your card was not charged for this attempt. Select “Pay now” beside the pending reservation to create a fresh checkout session.</p></div></div>
        </section>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link to="/reservations" className="rounded-xl bg-[#f27d4b] px-6 py-3 text-center text-sm font-bold text-white shadow-lg shadow-[#f27d4b]/20 transition hover:bg-[#e46738]">Try payment again</Link><Link to="/dashboard" className="rounded-xl border border-[#d8dde6] bg-white px-6 py-3 text-center text-sm font-bold text-[#344054] transition hover:border-[#f27d4b] hover:text-[#e46738]">Back to dashboard</Link></div>
      </div>
    </main>
  );
}


