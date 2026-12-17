import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Logo } from "../components/shared";
import { ParkingMap } from "../components/Parking";

export function FacilityDetails({ facility, onBack }) {
  if (!facility)
    return (
      <main className="min-h-screen bg-[#f3f8fc] p-8 text-center">
        <p className="text-[#647b95]">
          This parking facility could not be found.
        </p>
        <Link
          to="/dashboard"
          className="mt-4 inline-block font-bold text-[#1677ff]"
        >
          Back to dashboard
        </Link>
      </main>
    );
  const parkingSpots = facility.parkingSpots ?? [];
  const spaces = parkingSpots.length;
  const floors = new Set(
    parkingSpots
      .map((spot) => spot.floor)
      .filter((floor) => floor !== undefined && floor !== null),
  ).size;
  const [searchParams] = useSearchParams();
  const date =
    searchParams.get("date") || new Date().toISOString().slice(0, 10);
  const from = searchParams.get("from") || "09:00";
  const to = searchParams.get("to") || "12:00";
  const rate =
    facility.hourlyRate != null
      ? `€${Number(facility.hourlyRate).toFixed(2)}`
      : "—";
  const sharedCard =
    "rounded-3xl border border-[#dfe8f1] bg-white shadow-[0_16px_40px_rgba(16,35,63,0.06)]";

  return (
    <main className="min-h-screen bg-[#f3f8fc] text-[#10233f]">
      <header className="border-b border-[#dfe8f1] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
          <Logo />
          <button
            onClick={onBack}
            className="text-right text-sm font-bold text-[#1677ff] transition hover:text-[#0d5ed1]"
          >
            ← Back to parking
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-2 lg:grid-rows-[auto_auto_auto]">
          <section className="flex min-h-[150px] flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1677ff]">
              FACILITY DETAILS
            </p>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-4xl font-bold tracking-tight text-[#10233f] sm:text-5xl">
                  {facility.name}
                </h1>
                <p className="mt-3 text-base text-[#647b95]">
                  {facility.areaName || "Location available on the map"} ·{" "}
                  {spaces} parking {spaces === 1 ? "space" : "spaces"}
                </p>
              </div>
              <div className="rounded-2xl bg-[#e8f8fc] px-4 py-3 text-right ring-1 ring-[#b9e8f1]">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#087f9d]">
                  Hourly rate
                </p>
                <p className="mt-0.5 text-2xl font-extrabold tracking-tight text-[#10233f]">
                  {rate}
                  <span className="ml-1 text-sm font-bold text-[#647b95]">
                    / hour
                  </span>
                </p>
              </div>
            </div>
          </section>
          <section
            className={`${sharedCard} flex min-h-[150px] flex-col justify-center p-6 sm:p-8`}
          >
            <h2 className="font-display text-xl font-bold">Secure your spot</h2>
            <p className="mt-2 text-sm leading-6 text-[#647b95]">
              Free refunds for cancellation before the reservation starts.
            </p>
            <Link
              to={`/reserve/${facility.id}?date=${date}&from=${from}&to=${to}`}
              className="mt-5 flex h-12 items-center justify-center rounded-xl bg-[#1677ff] font-bold text-white shadow-lg shadow-[#1677ff]/20 transition hover:bg-[#0d5ed1]"
            >
              Book a space
            </Link>
          </section>
          <div className="h-[360px] overflow-hidden rounded-3xl border border-[#cbd9e6] bg-[#e8f1f7] shadow-sm sm:h-[440px]">
            {facility.imageUrl ? (
              <img
                src={facility.imageUrl}
                alt={`${facility.name} parking facility`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[#647b95]">
                <span className="text-4xl">▧</span>
                <p className="mt-3 font-bold text-[#243b5a]">
                  Facility photo coming soon
                </p>
                <p className="mt-1 text-sm">
                  A photo of this parking facility will appear here.
                </p>
              </div>
            )}
          </div>
          <div className="h-[360px] overflow-hidden rounded-3xl border border-[#cbd9e6] bg-white shadow-[0_16px_40px_rgba(16,35,63,0.08)] sm:h-[440px]">
            <ParkingMap facilities={[facility]} className="h-full w-full" />
          </div>
          <InfoSection title="About this location" className={sharedCard}>
            <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
              <Info label="Address" value={facility.areaName} />
              <Info label="Area" value={facility.areaName} />
              <Info
                label="Levels / floors"
                value={floors ? `${floors}` : null}
              />
              <Info label="Location type" value="Indoor parking" />
            </div>
          </InfoSection>
          <InfoSection title="Contact information" className={sharedCard}>
            <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
              <Info
                label="Telephone"
                value={facility.telephone}
                href={
                  facility.telephone ? `tel:${facility.telephone}` : undefined
                }
              />
              <Info
                label="Email"
                value={facility.email}
                href={facility.email ? `mailto:${facility.email}` : undefined}
              />
              <Info label="Parking spaces" value={`${spaces} total`} />
            </div>
          </InfoSection>
        </div>
      </div>
    </main>
  );
}

function InfoSection({ title, children, className }) {
  return (
    <section className={`${className} p-6 sm:p-8`}>
      <h2 className="font-display text-2xl font-bold text-[#10233f]">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}
function Info({ label, value, href }) {
  const content = value || "Not provided";
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#8aa0b7]">
        {label}
      </p>
      {href ? (
        <a
          href={href}
          className="mt-2 block break-words text-sm font-semibold text-[#1677ff] hover:underline"
        >
          {content}
        </a>
      ) : (
        <p className="mt-2 break-words text-sm font-semibold text-[#243b5a]">
          {content}
        </p>
      )}
    </div>
  );
}
