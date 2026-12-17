import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getReservations } from "../api";

export function PaymentSuccess() {
  const searchParams = new URLSearchParams(window.location.search);
  const reservationId =
    searchParams.get("reservationId") || searchParams.get("reservation_id");
  const sessionId = searchParams.get("session_id");
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getReservations()
      .then((items) => {
        const reservations = Array.isArray(items) ? items : [];
        setReservation(
          (reservationId
            ? reservations.find(
                (item) => String(item.id) === String(reservationId),
              )
            : reservations[0]) ?? null,
        );
      })
      .catch(() => setReservation(null))
      .finally(() => setLoading(false));
  }, [reservationId]);
  const formatDateTime = (value) =>
    value
      ? new Intl.DateTimeFormat(undefined, {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(new Date(value))
      : "—";
  const amount =
    reservation?.totalPrice == null
      ? "—"
      : `€${Number(reservation.totalPrice).toFixed(2)}`;
  return (
    <main className="min-h-screen bg-[#f3f8fc] px-5 py-10 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-[#e8f8fc] p-4 shadow-sm ring-1 ring-[#b9e8f1]">
            <img
              src="/icons/car-certification-svgrepo-com.svg"
              alt="Payment successful"
              className="h-full w-full"
            />
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#1677ff]">
            Payment complete
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#10233f] sm:text-5xl">
            Thank you for your reservation
          </h1>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-[#647b95]">
            Your payment was received successfully. We’ve saved your parking
            reservation and sent the details to your account.
          </p>
        </div>
        <section className="mt-10 overflow-hidden rounded-3xl border border-[#dfe8f1] bg-white shadow-[0_18px_50px_rgba(16,35,63,0.08)]">
          <div className="flex flex-col gap-3 border-b border-[#eef3f7] px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8aa0b7]">
                Reservation details
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#10233f]">
                {reservation?.facilityName || "Your parking reservation"}
              </h2>
            </div>
            <span className="w-fit rounded-full bg-[#e8f8fc] px-3 py-1.5 text-sm font-bold text-[#087f9d]">
              {reservation?.reservationStatus?.replaceAll("_", " ") ||
                "Payment received"}
            </span>
          </div>
          <div className="grid gap-6 px-6 py-7 sm:grid-cols-2 sm:px-8">
            <Detail
              label="Reservation number"
              value={
                reservation?.id
                  ? `#${reservation.id}`
                  : reservationId
                    ? `#${reservationId}`
                    : "Available in My reservations"
              }
            />
            <Detail
              label="Amount paid"
              value={amount}
              valueClass="text-xl font-bold text-[#10233f]"
            />
            <Detail
              label="Start"
              value={
                loading
                  ? "Loading…"
                  : formatDateTime(reservation?.startDateTime)
              }
            />
            <Detail
              label="End"
              value={
                loading ? "Loading…" : formatDateTime(reservation?.endDateTime)
              }
            />
            <Detail
              label="Payment status"
              value="Paid"
              valueClass="text-[#087f9d]"
            />
            <Detail label="Payment method" value="Secure card payment" />
          </div>
          {sessionId && (
            <div className="mx-6 mb-7 rounded-2xl bg-[#f3f8fc] px-4 py-3 text-xs text-[#647b95] sm:mx-8">
              Payment reference:{" "}
              <span className="font-semibold text-[#243b5a]">{sessionId}</span>
            </div>
          )}
        </section>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/reservations"
            className="rounded-xl bg-[#1677ff] px-6 py-3 text-center text-sm font-bold text-white shadow-lg shadow-[#1677ff]/20 transition hover:bg-[#0d5ed1]"
          >
            View my reservations
          </Link>
          <Link
            to="/dashboard"
            className="rounded-xl border border-[#cbd9e6] bg-white px-6 py-3 text-center text-sm font-bold text-[#243b5a] transition hover:border-[#1677ff] hover:text-[#1677ff]"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
function Detail({ label, value, valueClass = "text-[#344054]" }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#8aa0b7]">
        {label}
      </p>
      <p className={`mt-2 text-sm ${valueClass}`}>{value}</p>
    </div>
  );
}
