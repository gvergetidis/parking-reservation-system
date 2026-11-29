import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Logo } from "../components/shared";
import { ParkingMap } from "../components/Parking";

const openingHours = [
  ["Monday – Sunday", "Open 24 hours"],
];

export function FacilityDetails({ facility, onBack }) {
  if (!facility) {
    return (
      <main className="min-h-screen bg-[#f6f7f9] p-8 text-center">
        <p className="text-[#667085]">This parking facility could not be found.</p>
        <Link to="/dashboard" className="mt-4 inline-block font-bold text-[#e46738]">Back to dashboard</Link>
      </main>
    );
  }

  const spaces = facility.parkingSpots?.length ?? 0;
  const [searchParams] = useSearchParams();
  const date = searchParams.get("date") || new Date().toISOString().slice(0, 10);
  const from = searchParams.get("from") || "09:00";
  const to = searchParams.get("to") || "12:00";
  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <button onClick={onBack} className="text-sm font-bold text-[#e46738]">← Back to parking</button>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">FACILITY INFORMATION</p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#172033] sm:text-5xl">{facility.name}</h1>
            <p className="mt-3 text-base text-[#667085]">{facility.areaName} · {spaces} spaces available</p>

            <div className="mt-8 aspect-[16/8] overflow-hidden rounded-3xl border border-[#d8dde6] bg-[#eef0f3]">
              {facility.imageUrl ? <img src={facility.imageUrl} alt={`${facility.name} parking facility`} className="h-full w-full object-cover" /> : (
              <div className="flex h-full flex-col items-center justify-center text-center text-[#667085]">
                <span className="text-4xl">▧</span>
                <p className="mt-3 font-bold text-[#344054]">Facility photo coming soon</p>
                <p className="mt-1 text-sm">A photo of this parking facility will appear here.</p>
              </div>
              )}
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <article className="rounded-2xl border border-[#e7e9ee] bg-white p-6 shadow-sm">
                <h2 className="font-display text-xl font-bold">About this facility</h2>
                <p className="mt-3 text-sm leading-7 text-[#667085]">Convenient parking in {facility.areaName}. Reserve a space ahead of time and arrive with peace of mind.</p>
              </article>
              <article className="rounded-2xl border border-[#e7e9ee] bg-white p-6 shadow-sm">
                <h2 className="font-display text-xl font-bold">Opening hours</h2>
                {openingHours.map(([day, hours]) => <div key={day} className="mt-3 flex justify-between gap-4 text-sm"><span className="text-[#667085]">{day}</span><strong>{hours}</strong></div>)}
              </article>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-3xl border border-[#d8dde6] shadow-sm"><ParkingMap facilities={[facility]} /></div>
            <div className="rounded-2xl border border-[#e7e9ee] bg-white p-6 shadow-sm">
              <h2 className="font-display text-xl font-bold">Ready to park?</h2>
              <p className="mt-2 text-sm text-[#667085]">Choose your time and reserve a space at {facility.name}.</p>
              <Link to={`/reserve/${facility.id}?date=${date}&from=${from}&to=${to}`} className="mt-5 flex h-12 items-center justify-center rounded-xl bg-[#f27d4b] font-bold text-white shadow-lg shadow-[#f27d4b]/20 hover:bg-[#e46738]">Book a space</Link>
              {(facility.telephone || facility.email) && <div className="mt-5 border-t border-[#eef0f3] pt-5 text-sm text-[#667085]">{facility.telephone && <p>☎ {facility.telephone}</p>}{facility.email && <p className="mt-1">✉ {facility.email}</p>}</div>}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
