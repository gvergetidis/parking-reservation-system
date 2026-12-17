import React, { useEffect, useState } from "react";
import { getReservations, startReservationPayment } from "../api";
import { Logo } from "../components/shared";

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function statusLabel(status) {
  return String(status || "Pending_Payment").replaceAll("_", " ");
}

function statusClass(status) {
  if (["Completed", "Confirmed"].includes(status))
    return "bg-[#e9f8ef] text-[#207a42]";
  if (["Cancelled", "Overdue"].includes(status))
    return "bg-[#fff1eb] text-[#c6532b]";
  return "bg-[#fff8e6] text-[#9a6b00]";
}

export function Reservations({ onBack, onLogout, onCancel, onDetails }) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payingId, setPayingId] = useState(null);
  const [paymentError, setPaymentError] = useState("");

  async function retryPayment(reservationId) {
    setPayingId(reservationId);
    setPaymentError("");
    try {
      const payment = await startReservationPayment(reservationId);
      if (!payment?.sessionUrl)
        throw new Error("The server did not return a payment checkout URL.");
      window.location.assign(payment.sessionUrl);
    } catch (requestError) {
      setPaymentError(
        requestError.message || "Could not start payment. Please try again.",
      );
      setPayingId(null);
    }
  }

  useEffect(() => {
    let active = true;
    getReservations()
      .then(
        (response) =>
          active &&
          setReservations(
            (Array.isArray(response) ? response : []).sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            ),
          ),
      )
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="rounded-xl px-3 py-2 text-sm font-bold text-[#667085] hover:text-[#1677ff]"
            >
              Dashboard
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
      <div className="mx-auto max-w-5xl px-6 py-10 lg:px-10 lg:py-14">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#1677ff]">
          YOUR BOOKINGS
        </p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[#10233f]">
          My reservations
        </h1>
        <p className="mt-3 text-[#667085]">
          Keep track of your upcoming and previous parking reservations.
        </p>

        {loading && (
          <p className="mt-10 text-[#667085]">Loading your reservations…</p>
        )}
        {error && (
          <p className="mt-10 rounded-2xl bg-[#fff1eb] p-5 text-sm text-[#c6532b]">
            Could not load reservations: {error}
          </p>
        )}
        {paymentError && (
          <p className="mt-6 rounded-2xl bg-[#fff1eb] p-5 text-sm text-[#c6532b]">
            Could not start payment: {paymentError}
          </p>
        )}
        {!loading && !error && reservations.length === 0 && (
          <section className="mt-10 rounded-3xl border border-dashed border-[#d8dde6] bg-white p-10 text-center">
            <h2 className="font-display text-2xl font-bold text-[#10233f]">
              No reservations yet
            </h2>
            <p className="mt-2 text-[#667085]">
              Your confirmed parking reservations will appear here.
            </p>
            <button
              onClick={onBack}
              className="mt-6 rounded-xl bg-[#1677ff] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#1677ff]/20 hover:bg-[#0f63d8]"
            >
              Find parking
            </button>
          </section>
        )}
        {!loading && !error && reservations.length > 0 && (
          <div className="mt-10 grid gap-4">
            {reservations.map((reservation) => (
              <article
                key={reservation.id}
                className="overflow-hidden rounded-2xl border border-[#e7e9ee] bg-white shadow-sm sm:flex"
              >
                <div className="h-44 bg-[#eef0f3] sm:h-auto sm:w-52 sm:shrink-0">
                  {reservation.facilityImageUrl ? (
                    <img
                      src={reservation.facilityImageUrl}
                      alt={reservation.facilityName || "Parking facility"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-sm font-bold text-[#98a2b3]">
                      PARKLY
                    </div>
                  )}
                </div>
                <div className="flex-1 p-5 sm:flex sm:items-center sm:justify-between sm:p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1677ff]">
                        Reservation #{reservation.id}
                      </p>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(reservation.reservationStatus)}`}
                      >
                        {statusLabel(reservation.reservationStatus)}
                      </span>
                    </div>
                    <button
                      onClick={() => onDetails(reservation)}
                      className="mt-2 text-left font-display text-xl font-bold text-[#10233f] hover:text-[#1677ff]"
                    >
                      {reservation.facilityName || "Parking reservation"}
                    </button>
                    <p className="mt-1 text-sm text-[#667085]">
                      {formatDateTime(reservation.startDateTime)} –{" "}
                      {formatDateTime(reservation.endDateTime)}
                    </p>
                    <button
                      onClick={() => onDetails(reservation)}
                      className="mt-4 rounded-xl bg-[#1677ff] px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#0f63d8]"
                    >
                      View details
                    </button>
                  </div>
                  <div className="mt-5 border-t border-[#eef0f3] pt-4 sm:mt-0 sm:border-0 sm:pt-0 sm:text-right">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#98a2b3]">
                      Total
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#172033]">
                      €{Number(reservation.totalPrice ?? 0).toFixed(2)}
                    </p>
                    {reservation.reservationStatus === "Pending_Payment" && (
                      <button
                        onClick={() => retryPayment(reservation.id)}
                        disabled={payingId === reservation.id}
                        className="mt-3 rounded-xl bg-[#f27d4b] px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#e46738] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {payingId === reservation.id
                          ? "Creating payment…"
                          : "Create new payment"}
                      </button>
                    )}
                    {reservation.reservationStatus === "Confirmed" && (
                      <button
                        onClick={() => onCancel(reservation)}
                        className="mt-3 rounded-xl border border-[#1677ff] px-4 py-2 text-sm font-bold text-[#1677ff] hover:bg-[#e8f8fc]"
                      >
                        Cancel reservation
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
