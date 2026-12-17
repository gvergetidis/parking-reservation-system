import React from "react";
import { Link } from "react-router-dom";

export function PaymentFailure() {
  return (
    <main className="min-h-screen bg-[#f3f8fc] px-5 py-10 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-[#e8f8fc] p-4 shadow-sm ring-1 ring-[#b9e8f1]">
            <img
              src="/icons/car-allert-svgrepo-com.svg"
              alt="Payment not completed"
              className="h-full w-full"
            />
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#1677ff]">
            Payment not completed
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#10233f] sm:text-5xl">
            Your reservation is still waiting
          </h1>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-[#647b95]">
            We couldn’t complete the payment this time. Your reservation may
            still be held, so you can return to your reservations and try again
            with a new payment.
          </p>
        </div>
        <section className="mt-10 overflow-hidden rounded-3xl border border-[#dfe8f1] bg-white p-6 shadow-[0_18px_50px_rgba(16,35,63,0.08)] sm:p-8">
          <h2 className="font-display text-xl font-bold text-[#10233f]">
            No charge was made
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#647b95]">
            Your card was not charged for this attempt. Select “Pay now” beside
            the pending reservation to create a fresh checkout session.
          </p>
        </section>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/reservations"
            className="rounded-xl bg-[#1677ff] px-6 py-3 text-center text-sm font-bold text-white shadow-lg shadow-[#1677ff]/20 transition hover:bg-[#0d5ed1]"
          >
            Try payment again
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
