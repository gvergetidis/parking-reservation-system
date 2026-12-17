import React from "react";
import { Logo } from "../components/shared";

const dateTime = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
const label = (value) =>
  String(value || "Pending_Payment").replaceAll("_", " ");
const statusClass = (value) =>
  ["Confirmed", "Completed"].includes(value)
    ? "bg-[#e9f8ef] text-[#207a42]"
    : ["Cancelled", "Overdue"].includes(value)
      ? "bg-[#fff1eb] text-[#c6532b]"
      : "bg-[#fff8e6] text-[#9a6b00]";

export function ReservationDetails({
  reservation,
  onBack,
  onCancel,
  onLogout,
}) {
  if (!reservation)
    return (
      <main className="min-h-screen bg-[#f6f7f9] p-10 text-center">
        Reservation not found.
      </main>
    );
  return (
    <main className="min-h-screen bg-[#f5f9fc]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Logo />
          <div className="flex gap-3">
            <button
              onClick={onBack}
              className="px-3 py-2 text-sm font-bold text-[#667085]"
            >
              My reservations
            </button>
            <button
              onClick={onLogout}
              className="rounded-xl border border-[#d8dde6] px-4 py-2 text-sm font-bold text-[#344054]"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-6 py-10 lg:py-14">
        <button onClick={onBack} className="text-sm font-bold text-[#1677ff]">
          ← Back to reservations
        </button>
        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1677ff]">
              RESERVATION DETAILS
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold text-[#10233f]">
              {reservation.facilityName || "Parking reservation"}
            </h1>
            <p className="mt-2 text-[#667085]">Reservation #{reservation.id}</p>
          </div>
          <span
            className={`rounded-full px-4 py-2 text-sm font-bold ${statusClass(reservation.reservationStatus)}`}
          >
            {label(reservation.reservationStatus)}
          </span>
        </div>
        <section className="mt-8 rounded-3xl border border-[#e7e9ee] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[#172033]">
            Booking summary
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <Info title="Starts" value={dateTime(reservation.startDateTime)} />
            <Info title="Ends" value={dateTime(reservation.endDateTime)} />
            <Info
              title="Vehicle"
              value={reservation.vehicleLicensePlate || "—"}
            />
            <Info
              title="Parking spot"
              value={reservation.parkingSpotName || "—"}
            />
            <Info title="Booked on" value={dateTime(reservation.createdAt)} />
            <Info
              title="Duration"
              value={`${reservation.numberOfHours || 0} hours`}
            />
          </div>
          {reservation.reservationStatus === "Confirmed" && (
            <button
              onClick={() => onCancel(reservation)}
              className="mt-8 w-full rounded-xl border border-[#1677ff] px-4 py-3 text-sm font-bold text-[#1677ff] hover:bg-[#e8f8fc]"
            >
              Cancel reservation
            </button>
          )}
        </section>
      </div>
    </main>
  );
}
function Info({ title, value }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-[#98a2b3]">
        {title}
      </p>
      <p className="mt-2 font-semibold text-[#172033]">{value}</p>
    </div>
  );
}
