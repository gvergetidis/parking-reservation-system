import React, { useState } from "react";
import { Logo, inputClassName, recentReservations, similarAreas } from "../components/shared";
export function Dashboard({ areas, user, onLogout, onSearchParking, onAdmin, onVehicles, onReservations, onProfile, isAdmin }) {
  const [areaQuery, setAreaQuery] = useState("");
  const [selectedArea, setSelectedArea] = useState(null);
  const suggestions = similarAreas(areaQuery, areas);
  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <div className="flex items-center gap-3">
            <button onClick={onVehicles} className="rounded-xl px-3 py-2 text-sm font-bold text-[#667085] hover:text-[#e46738]">My vehicles</button>
            <button onClick={onReservations} className="rounded-xl px-3 py-2 text-sm font-bold text-[#667085] hover:text-[#e46738]">My reservations</button>
            {isAdmin && <button
              onClick={onAdmin}
              className="rounded-xl bg-[#fff1eb] px-4 py-2 text-sm font-bold text-[#c6532b]"
            >
              Admin
            </button>}
            <button
              type="button"
              onClick={onProfile}
              aria-label="Open profile"
              title="Profile"
              className="grid h-10 w-10 place-items-center rounded-full bg-[#f8a078] text-sm font-bold text-[#172033] ring-4 ring-[#fff1eb] transition hover:bg-[#f27d4b]"
            >
              {user?.fname?.[0] || user?.username?.[0] || "U"}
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
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10 lg:py-14">
        <div className="mb-10">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">
            YOUR PARKING HOME
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[#172033] sm:text-5xl">
            Where are you going?
          </h1>
          <p className="mt-3 text-base text-[#667085]">
            Search a nearby area and find your parking spot.
          </p>
        </div>
        <section className="rounded-3xl bg-[#172033] p-6 text-white shadow-xl shadow-[#172033]/10 sm:p-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#f8a078]">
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
            className="mt-8 grid gap-4 rounded-2xl bg-white p-4 text-[#172033] sm:grid-cols-[1fr_auto]"
          >
            <label>
              <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#667085]">
                Search an area
              </span>
              <input
                value={areaQuery}
                onChange={(event) => {
                  setAreaQuery(event.target.value);
                  setSelectedArea(null);
                }}
                className={inputClassName}
                placeholder="Type an area"
                autoComplete="off"
              />
              {suggestions.length > 0 && !selectedArea && (
                <div className="relative">
                  <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-[#d8dde6] bg-white text-[#172033] shadow-lg">
                    {suggestions.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => {
                          setSelectedArea(item);
                          setAreaQuery(item.name);
                        }}
                        className="block w-full px-4 py-3 text-left text-sm hover:bg-[#fff1eb]"
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </label>
            <button
              disabled={!selectedArea}
              className="mt-6 h-12 rounded-xl bg-[#f27d4b] px-6 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Search parking
            </button>
          </form>
        </section>
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-[#172033]">
            Recent reservations
          </h2>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {recentReservations.map((reservation) => (
              <article
                key={reservation.facility}
                className="rounded-2xl border border-[#e7e9ee] bg-white p-5 shadow-sm"
              >
                <h3 className="font-display text-lg font-bold">
                  {reservation.facility}
                </h3>
                <p className="mt-1 text-sm text-[#667085]">
                  {reservation.area} Spot {reservation.spot}
                </p>
                <p className="mt-5 border-t border-[#eef0f3] pt-4 text-sm text-[#667085]">
                  {reservation.date} {reservation.time}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}


