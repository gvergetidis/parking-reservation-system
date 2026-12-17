import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { cancelReservation, getReservations } from "../api";
import { Logo } from "../components/shared";

function formatDateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function CancelReservation({ onBack, onLogout }) {
  const { reservationId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [reservation, setReservation] = useState(
    location.state?.reservation ?? null,
  );
  const [loading, setLoading] = useState(!location.state?.reservation);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (reservation) return undefined;
    let active = true;
    getReservations()
      .then((items) => {
        const found = (Array.isArray(items) ? items : []).find(
          (item) => String(item.id) === String(reservationId),
        );
        if (!found) throw new Error("Reservation not found.");
        if (active) setReservation(found);
      })
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [reservation, reservationId]);

  const submit = async () => {
    setSubmitting(true);
    setError("");
    try {
      await cancelReservation(reservation.id);
      navigate(`/reservations/${reservation.id}/cancelled`, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="rounded-xl px-3 py-2 text-sm font-bold text-[#667085] hover:text-[#e46738]"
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
      <div className="mx-auto max-w-2xl px-6 py-10 lg:py-14">
        {loading && (
          <p className="text-[#667085]">Loading reservation details…</p>
        )}
        {error && !reservation && (
          <p className="rounded-2xl bg-[#fff1eb] p-5 text-sm text-[#c6532b]">
            {error}
          </p>
        )}
        {!loading && reservation && (
          <>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">
              CANCEL RESERVATION
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#172033]">
              Are you sure?
            </h1>
            <p className="mt-3 text-[#667085]">
              Your reservation will be cancelled and the full amount paid will
              be refunded to the original payment card.
            </p>
            <section className="mt-8 rounded-3xl border border-[#e7e9ee] bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start justify-between gap-5 border-b border-[#eef0f3] pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e46738]">
                    Reservation #{reservation.id}
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[#172033]">
                    {reservation.facilityName || "Parking reservation"}
                  </h2>
                </div>
                <p className="text-right text-2xl font-bold text-[#172033]">
                  €{Number(reservation.totalPrice ?? 0).toFixed(2)}
                </p>
              </div>
              <dl className="grid gap-4 py-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-bold uppercase tracking-wide text-[#98a2b3]">
                    Start
                  </dt>
                  <dd className="mt-1 text-[#344054]">
                    {formatDateTime(reservation.startDateTime)}
                  </dd>
                </div>
                <div>
                  <dt className="font-bold uppercase tracking-wide text-[#98a2b3]">
                    End
                  </dt>
                  <dd className="mt-1 text-[#344054]">
                    {formatDateTime(reservation.endDateTime)}
                  </dd>
                </div>
                <div>
                  <dt className="font-bold uppercase tracking-wide text-[#98a2b3]">
                    Payment
                  </dt>
                  <dd className="mt-1 text-[#344054]">Paid · full refund</dd>
                </div>
                <div>
                  <dt className="font-bold uppercase tracking-wide text-[#98a2b3]">
                    Refund destination
                  </dt>
                  <dd className="mt-1 text-[#344054]">Original payment card</dd>
                </div>
              </dl>
              <div className="rounded-2xl bg-[#fff8f4] p-4 text-sm leading-6 text-[#667085]">
                Stripe will process the refund automatically. Your card provider
                may take several business days to display the funds.
              </div>
              {error && (
                <p className="mt-4 rounded-2xl bg-[#fff1eb] p-4 text-sm text-[#c6532b]">
                  Could not cancel this reservation: {error}
                </p>
              )}
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={onBack}
                  disabled={submitting}
                  className="rounded-xl border border-[#d8dde6] px-5 py-3 text-sm font-bold text-[#344054] disabled:opacity-50"
                >
                  Keep reservation
                </button>
                <button
                  onClick={submit}
                  disabled={
                    submitting || reservation.reservationStatus !== "Confirmed"
                  }
                  className="rounded-xl bg-[#1677ff] px-5 py-3 font-bold text-white shadow-lg shadow-[#1677ff]/20 hover:bg-[#0f63d8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Cancelling…" : "Cancel and refund"}
                </button>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
