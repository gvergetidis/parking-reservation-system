import React, { useEffect, useMemo, useState } from "react";
import { getAvailableParkingSpots } from "../api";
import { Logo, inputClassName } from "../components/shared";
import { ParkingMap, ParkingCard } from "../components/Parking";

export function ParkingResults({ areaId, areas, facilities, onBack }) {
  const initialAreaId = Number(areaId);
  const [filters, setFilters] = useState({
    areaId: Number.isNaN(initialAreaId) ? (areas[0]?.id ?? "") : initialAreaId,
    from: "09:00",
    to: "12:00",
    date: new Date().toISOString().slice(0, 10),
  });
  const [availability, setAvailability] = useState({});
  const [mobileView, setMobileView] = useState("map");
  const selectedArea = areas.find((area) => area.id === Number(filters.areaId));
  const visibleFacilities = useMemo(
    () =>
      facilities.filter(
        (facility) => facility.areaId === Number(filters.areaId),
      ),
    [facilities, filters.areaId],
  );

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      visibleFacilities.map(async (facility) => {
        try {
          return [
            facility.id,
            (
              await getAvailableParkingSpots(
                facility.id,
                `${filters.date}T${filters.from}:00`,
                `${filters.date}T${filters.to}:00`,
              )
            ).length,
          ];
        } catch {
          return [facility.id, 0];
        }
      }),
    ).then((entries) => {
      if (!cancelled) setAvailability(Object.fromEntries(entries));
    });
    return () => {
      cancelled = true;
    };
  }, [visibleFacilities, filters.date, filters.from, filters.to]);

  const facilitiesWithAvailability = visibleFacilities.map((facility) => ({
    ...facility,
    spaces: availability[facility.id] ?? 0,
  }));
  const searchParams = `?date=${filters.date}&from=${filters.from}&to=${filters.to}`;
  const update = (key, value) =>
    setFilters((current) => ({ ...current, [key]: value }));

  return (
    <main className="relative h-screen overflow-hidden bg-[#eef5fa]">
      <div
        className={`${mobileView === "list" ? "hidden md:block" : "block"} absolute inset-0 z-0`}
      >
        <ParkingMap
          facilities={facilitiesWithAvailability}
          searchParams={searchParams}
        />
      </div>
      <header className="absolute inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-[#dfe8f1] bg-white/95 px-4 shadow-sm">
        <Logo />
        <div className="flex items-center gap-2">
          <div
            className="flex rounded-xl border border-[#cbd9e6] bg-[#eef5fa] p-1 md:hidden"
            role="group"
            aria-label="Choose map or list view"
          >
            <button
              type="button"
              onClick={() => setMobileView("map")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${mobileView === "map" ? "bg-white text-[#1677ff] shadow-sm" : "text-[#647b95]"}`}
            >
              Map
            </button>
            <button
              type="button"
              onClick={() => setMobileView("list")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${mobileView === "list" ? "bg-white text-[#1677ff] shadow-sm" : "text-[#647b95]"}`}
            >
              List
            </button>
          </div>
          <button
            onClick={onBack}
            className="text-sm font-bold text-[#1677ff] hover:text-[#0f63d8]"
          >
            ← Back to dashboard
          </button>
        </div>
      </header>

      <section className="absolute left-2 right-2 top-[4.5rem] z-20 rounded-2xl border border-[#dfe8f1] bg-white p-3 shadow-xl sm:left-1/2 sm:right-auto sm:top-20 sm:w-[min(760px,calc(100%-2rem))] sm:-translate-x-1/2 sm:p-4">
        <div className="mb-2 sm:mb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1677ff] sm:text-xs sm:tracking-[0.2em]">
            Parking search
          </p>
          <h1 className="mt-0.5 text-base font-bold text-[#10233f] sm:mt-1 sm:text-xl">
            Parking in {selectedArea?.name ?? "Selected area"}
          </h1>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          <label className="text-xs sm:text-sm">
            Date
            <input
              type="date"
              value={filters.date}
              onChange={(e) => update("date", e.target.value)}
              className={`${inputClassName} h-10 px-2 text-xs sm:h-13 sm:px-4 sm:text-[15px]`}
            />
          </label>
          <label className="text-xs sm:text-sm">
            Area
            <select
              value={filters.areaId}
              onChange={(e) => update("areaId", Number(e.target.value))}
              className={`${inputClassName} h-10 px-2 text-xs sm:h-13 sm:px-4 sm:text-[15px]`}
            >
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs sm:text-sm">
            From
            <input
              type="time"
              value={filters.from}
              onChange={(e) => update("from", e.target.value)}
              className={`${inputClassName} h-10 px-2 text-xs sm:h-13 sm:px-4 sm:text-[15px]`}
            />
          </label>
          <label className="text-xs sm:text-sm">
            To
            <input
              type="time"
              value={filters.to}
              onChange={(e) => update("to", e.target.value)}
              className={`${inputClassName} h-10 px-2 text-xs sm:h-13 sm:px-4 sm:text-[15px]`}
            />
          </label>
        </div>
      </section>

      <aside
        className={`${mobileView === "map" ? "hidden md:flex" : "flex"} absolute bottom-0 left-0 top-16 z-10 w-full flex-col overflow-hidden border-r border-[#dfe8f1] bg-[#eef5fa]/95 shadow-xl md:w-[min(430px,32vw)] md:flex`}
      >
        <div className="border-b border-[#dfe8f1] bg-white px-6 py-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1677ff]">
            Results
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#10233f]">
            Parking locations{" "}
            <span className="text-sm text-[#647b95]">
              {visibleFacilities.length}
            </span>
          </h2>
          <p className="mt-1 text-sm text-[#647b95]">
            {filters.from}–{filters.to}
          </p>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          {facilitiesWithAvailability.map((facility) => (
            <ParkingCard
              key={facility.id}
              parking={{
                ...facility,
                address: facility.areaName,
                imageUrl: facility.imageUrl,
                price: facility.hourlyRate
                  ? `€${Number(facility.hourlyRate).toFixed(2)}/hour`
                  : "",
                date: filters.date,
                from: filters.from,
                to: filters.to,
              }}
            />
          ))}
        </div>
      </aside>
    </main>
  );
}
