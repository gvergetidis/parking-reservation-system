import React from "react";
import { Logo } from "../components/shared";

export function CancellationComplete({ onReservations, onLogout }) {
  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <button
            onClick={onLogout}
            className="rounded-xl border border-[#d8dde6] px-4 py-2 text-sm font-bold text-[#344054]"
          >
            Log out
          </button>
        </div>
      </header>
      <div className="mx-auto flex min-h-[calc(100vh-81px)] max-w-2xl items-center justify-center px-6 py-12">
        <section className="w-full rounded-3xl border border-[#e7e9ee] bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#e9f8ef] text-3xl text-[#207a42]">
            ✓
          </div>
          <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">
            CANCELLATION COMPLETE
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#172033]">
            Reservation cancelled
          </h1>
          <p className="mx-auto mt-4 max-w-md leading-7 text-[#667085]">
            Your reservation has been cancelled successfully. Your refund will
            be completed automatically and returned to the original payment
            card.
          </p>
          <p className="mt-5 text-sm text-[#98a2b3]">
            Your card provider may take several business days to display the
            refunded amount.
          </p>
          <button
            onClick={onReservations}
            className="mt-8 rounded-xl bg-[#f27d4b] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#f27d4b]/20 hover:bg-[#e46738]"
          >
            Back to my reservations
          </button>
        </section>
      </div>
    </main>
  );
}
