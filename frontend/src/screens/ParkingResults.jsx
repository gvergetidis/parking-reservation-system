import React, { useMemo, useState } from "react";
import { Logo, inputClassName } from "../components/shared";
import { ParkingMap, ParkingCard } from "../components/Parking";

export function ParkingResults({ areaId, areas, facilities, onBack }) {
  const initialAreaId = Number(areaId);
  const [filters, setFilters] = useState({
    areaId: Number.isNaN(initialAreaId) ? areas[0]?.id ?? "" : initialAreaId,
    from: "09:00",
    to: "12:00",
    date: new Date().toISOString().slice(0, 10),
  });
  const selectedArea = areas.find((area) => area.id === Number(filters.areaId));
  const visibleFacilities = useMemo(
    () => facilities.filter((facility) => facility.areaId === Number(filters.areaId)),
    [facilities, filters.areaId],
  );

  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <button onClick={onBack} className="text-sm font-bold text-[#e46738]">
            ← Back to dashboard
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">
          PARKING SEARCH
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">
          Parking in {selectedArea?.name ?? "Selected area"}
        </h1>
        <section className="mt-7 grid gap-4 rounded-2xl border border-[#e7e9ee] bg-white p-5 shadow-sm md:grid-cols-[1.5fr_1fr_1fr_auto]">
          <label>
            <span className="mb-2 block text-xs font-bold uppercase text-[#667085]">Date</span>
            <input type="date" value={filters.date} onChange={(event) => setFilters({ ...filters, date: event.target.value })} className={inputClassName} />
          </label>
          <label>
            <span className="mb-2 block text-xs font-bold uppercase text-[#667085]">Area</span>
            <select
              value={filters.areaId}
              onChange={(event) => setFilters({ ...filters, areaId: Number(event.target.value) })}
              className={inputClassName}
            >
              {areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}
            </select>
          </label>
          <label>
            <span className="mb-2 block text-xs font-bold uppercase text-[#667085]">From</span>
            <input type="time" value={filters.from} onChange={(event) => setFilters({ ...filters, from: event.target.value })} className={inputClassName} />
          </label>
          <label>
            <span className="mb-2 block text-xs font-bold uppercase text-[#667085]">To</span>
            <input type="time" value={filters.to} onChange={(event) => setFilters({ ...filters, to: event.target.value })} className={inputClassName} />
          </label>
          <button className="mt-6 h-12 rounded-xl bg-[#172033] px-6 font-bold text-white">Update search</button>
        </section>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <section className="overflow-hidden rounded-3xl border border-[#d8dde6] shadow-sm">
            <ParkingMap facilities={visibleFacilities} searchParams={`?date=${filters.date}&from=${filters.from}&to=${filters.to}`} />
          </section>
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">Parking locations</h2>
              <span className="text-sm text-[#667085]">{filters.from}–{filters.to}</span>
            </div>
            <div className="space-y-4">
              {visibleFacilities.map((facility) => (
                <ParkingCard key={facility.id} parking={{
                  id: facility.id,
                  name: facility.name,
                  address: facility.areaName,
                  price: "",
                  spaces: facility.parkingSpots?.length ?? 0,
                  areaId: facility.areaId,
                  date: filters.date,
                  from: filters.from,
                  to: filters.to,
                }} />
              ))}
              {visibleFacilities.length === 0 && (
                <p className="rounded-2xl border border-dashed border-[#d8dde6] p-6 text-sm text-[#667085]">
                  No parking facilities are available in this area.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
