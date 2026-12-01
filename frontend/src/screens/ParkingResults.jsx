import React, { useEffect, useMemo, useState } from "react";
import { getAvailableParkingSpots } from "../api";
import { Logo, inputClassName } from "../components/shared";
import { ParkingMap, ParkingCard } from "../components/Parking";

export function ParkingResults({ areaId, areas, facilities, onBack }) {
  const initialAreaId = Number(areaId);
  const [filters, setFilters] = useState({ areaId: Number.isNaN(initialAreaId) ? areas[0]?.id ?? "" : initialAreaId, from: "09:00", to: "12:00", date: new Date().toISOString().slice(0, 10) });
  const [showResults, setShowResults] = useState(true);
  const [showSearch, setShowSearch] = useState(true);
  const [availability, setAvailability] = useState({});
  const selectedArea = areas.find((area) => area.id === Number(filters.areaId));
  const visibleFacilities = useMemo(() => facilities.filter((facility) => facility.areaId === Number(filters.areaId)), [facilities, filters.areaId]);
  useEffect(() => {
    let cancelled = false;
    const startTime = `${filters.date}T${filters.from}:00`;
    const endTime = `${filters.date}T${filters.to}:00`;
    Promise.all(visibleFacilities.map(async (facility) => {
      try {
        const spots = await getAvailableParkingSpots(facility.id, startTime, endTime);
        return [facility.id, spots.length];
      } catch (error) {
        console.error(`Failed to load availability for facility ${facility.id}`, error);
        return [facility.id, 0];
      }
    })).then((entries) => { if (!cancelled) setAvailability(Object.fromEntries(entries)); });
    return () => { cancelled = true; };
  }, [visibleFacilities, filters.date, filters.from, filters.to]);
  const facilitiesWithAvailability = visibleFacilities.map((facility) => ({ ...facility, spaces: availability[facility.id] ?? 0 }));
  const searchParams = `?date=${filters.date}&from=${filters.from}&to=${filters.to}`;
  const update = (key, value) => setFilters((current) => ({ ...current, [key]: value }));

  return (
    <main className="relative h-screen overflow-hidden bg-[#f6f7f9]">
      <div className="absolute inset-0 z-0"><ParkingMap facilities={facilitiesWithAvailability} searchParams={searchParams} /></div>
      <header className="absolute inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-[#e7e9ee] bg-white/95 px-4 shadow-sm backdrop-blur sm:px-6">
        <Logo /><button onClick={onBack} className="text-sm font-bold text-[#e46738]">← Back to dashboard</button>
      </header>

      {showSearch ? <section className="absolute left-4 right-4 top-20 z-20 rounded-2xl border border-[#e7e9ee] bg-white p-4 shadow-xl backdrop-blur sm:left-1/2 sm:right-auto sm:w-[min(760px,calc(100%-2rem))] sm:-translate-x-1/2 sm:p-5">
        <div className="mb-4 flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">Parking search</p><h1 className="mt-1 font-display text-xl font-bold tracking-tight">Parking in {selectedArea?.name ?? "Selected area"}</h1></div><button onClick={() => setShowSearch(false)} aria-label="Close search criteria" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f6f7f9] text-xl text-[#667085]">×</button></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr_1fr_1fr_auto]">
          <label><span className="mb-1.5 block text-xs font-bold uppercase text-[#667085]">Date</span><input type="date" value={filters.date} onChange={(e) => update("date", e.target.value)} className={inputClassName} /></label>
          <label><span className="mb-1.5 block text-xs font-bold uppercase text-[#667085]">Area</span><select value={filters.areaId} onChange={(e) => update("areaId", Number(e.target.value))} className={inputClassName}>{areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
          <label><span className="mb-1.5 block text-xs font-bold uppercase text-[#667085]">From</span><input type="time" value={filters.from} onChange={(e) => update("from", e.target.value)} className={inputClassName} /></label>
          <label><span className="mb-1.5 block text-xs font-bold uppercase text-[#667085]">To</span><input type="time" value={filters.to} onChange={(e) => update("to", e.target.value)} className={inputClassName} /></label>
          <button className="h-12 rounded-xl bg-[#172033] px-5 font-bold text-white sm:col-span-2 lg:col-span-1 lg:mt-6">Update search</button>
        </div>
      </section> : <button onClick={() => setShowSearch(true)} className="absolute left-4 top-20 z-20 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#172033] shadow-xl">Show search criteria</button>}

      {showResults ? <aside className="absolute bottom-4 left-4 top-20 z-10 flex w-[min(390px,calc(100%-2rem))] flex-col overflow-hidden rounded-2xl border border-[#e7e9ee] bg-[#f6f7f9]/95 shadow-xl backdrop-blur sm:bottom-6 sm:left-6 sm:top-24">
        <div className="flex items-start justify-between border-b border-[#e7e9ee] bg-white p-5"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">Results</p><div className="mt-1 flex items-baseline gap-2"><h2 className="font-display text-2xl font-bold">Parking locations</h2><span className="text-sm text-[#667085]">{visibleFacilities.length}</span></div><p className="mt-1 text-sm text-[#667085]">{filters.from}–{filters.to}</p></div><button onClick={() => setShowResults(false)} aria-label="Close parking results" className="grid h-9 w-9 place-items-center rounded-full bg-[#f6f7f9] text-xl text-[#667085]">×</button></div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">{facilitiesWithAvailability.map((facility) => <ParkingCard key={facility.id} parking={{ id: facility.id, name: facility.name, address: facility.areaName, price: facility.hourlyRate ? `€${Number(facility.hourlyRate).toFixed(2)}/hour` : "", spaces: facility.spaces, capacity: facility.parkingSpots?.length ?? 0, areaId: facility.areaId, date: filters.date, from: filters.from, to: filters.to }} />)}{visibleFacilities.length === 0 && <p className="rounded-2xl border border-dashed border-[#d8dde6] bg-white p-6 text-sm text-[#667085]">No parking facilities are available in this area.</p>}</div>
      </aside> : <button onClick={() => setShowResults(true)} className="absolute bottom-6 left-4 z-20 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#172033] shadow-xl sm:left-6">Show parking results</button>}
    </main>
  );
}
