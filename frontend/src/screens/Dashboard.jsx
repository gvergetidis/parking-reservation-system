import React, { useState } from "react";
import { Logo, inputClassName, similarAreas } from "../components/shared";
export function Dashboard({
  areas,
  user,
  onLogout,
  onSearchParking,
  onAdmin,
  onVehicles,
  onReservations,
  onProfile,
  isAdmin,
}) {
  const [areaQuery, setAreaQuery] = useState("");
  const [selectedArea, setSelectedArea] = useState(null);
  const [isAreaFocused, setIsAreaFocused] = useState(false);
  const suggestions = similarAreas(areaQuery, areas);
  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#dfe8f1] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4 lg:px-10">
          <Logo />
          <div className="flex items-center gap-1 sm:gap-3">
            <button
              onClick={onVehicles}
              className="rounded-xl px-3 py-2 text-sm font-bold text-[#526b86] transition hover:bg-[#eef8ff] hover:text-[#1677ff]"
            >
              My vehicles
            </button>
            <button
              onClick={onReservations}
              className="rounded-xl px-3 py-2 text-sm font-bold text-[#526b86] transition hover:bg-[#eef8ff] hover:text-[#1677ff]"
            >
              My reservations
            </button>
            {isAdmin && (
              <button
                onClick={onAdmin}
                className="rounded-xl bg-[#e8f8fc] px-4 py-2 text-sm font-bold text-[#087f9d]"
              >
                Admin
              </button>
            )}
            <button
              type="button"
              onClick={onProfile}
              aria-label="Open profile"
              title="Profile"
              className="grid h-10 w-10 place-items-center rounded-full bg-[#22c7e8] text-sm font-bold text-[#0b1f3a] ring-4 ring-[#e8f8fc] transition hover:bg-[#52d7eb]"
            >
              {user?.fname?.[0] || user?.username?.[0] || "U"}
            </button>
            <button
              onClick={onLogout}
              className="rounded-xl border border-[#cbd9e6] px-4 py-2 text-sm font-bold text-[#29415d] transition hover:border-[#1677ff] hover:text-[#1677ff]"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10 lg:py-12">
        <div className="mb-8">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#1677ff]">
            YOUR PARKING HOME
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[#10233f] sm:text-5xl">
            Find parking before you go.
          </h1>
          <p className="mt-3 text-base text-[#647b95]">
            Welcome back,{" "}
            <span className="font-bold text-[#10233f]">
              {user?.username || user?.fname || "there"}
            </span>
            . Search nearby parking and reserve your spot in seconds.
          </p>
        </div>
        <section className="rounded-3xl bg-[#0b1f3a] p-6 text-white shadow-xl shadow-[#0b1f3a]/15 sm:p-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#52d7eb]">
            Find parking
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Start with your destination.
          </h2>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (selectedArea) onSearchParking(selectedArea.id);
            }}
            className="mt-8 grid gap-4 rounded-2xl bg-white p-4 text-[#10233f] sm:grid-cols-[1fr_auto]"
          >
            <label className="relative block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#667085]">
                Search an area
              </span>
              <input
                value={areaQuery}
                onChange={(event) => {
                  setAreaQuery(event.target.value);
                  setSelectedArea(null);
                }}
                onFocus={() => setIsAreaFocused(true)}
                onBlur={() =>
                  window.setTimeout(() => setIsAreaFocused(false), 150)
                }
                className={inputClassName}
                placeholder="Type an area"
                autoComplete="off"
              />
              {isAreaFocused && suggestions.length > 0 && !selectedArea && (
                <div className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-[#d6e0ea] bg-white text-[#10233f] shadow-xl">
                  {suggestions.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => {
                        setSelectedArea(item);
                        setAreaQuery(item.name);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-[#eef8ff] focus:bg-[#eef8ff] focus:outline-none"
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              )}
            </label>
            <button
              disabled={!selectedArea}
              className="mt-6 h-13 rounded-xl bg-[#1677ff] px-6 font-bold text-white shadow-lg shadow-[#1677ff]/20 transition hover:bg-[#0f63d8] disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-44"
            >
              Search parking
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
