import React from "react";

export const inputClassName = "h-13 w-full rounded-xl border border-[#d6e0ea] bg-white px-4 text-[15px] text-[#10233f] outline-none transition placeholder:text-[#94a8bc] focus:border-[#1677ff] focus:ring-4 focus:ring-[#22c7e8]/20";
export const buttonClassName = "h-13 w-full rounded-xl bg-[#1677ff] font-bold text-white shadow-lg shadow-[#1677ff]/20 transition hover:bg-[#0f63d8] focus:outline-none focus:ring-4 focus:ring-[#22c7e8]/25 disabled:cursor-not-allowed disabled:opacity-70";

export const recentReservations = [
  { facility: "Central Square Parking", area: "Downtown", date: "18 Nov 2026", time: "09:00 - 12:00", spot: "A-24" },
  { facility: "Riverside Garage", area: "Riverside", date: "11 Nov 2026", time: "18:30 - 21:00", spot: "B-08" },
  { facility: "Market Street Lot", area: "Market District", date: "03 Nov 2026", time: "10:00 - 14:00", spot: "C-12" },
];

export function similarAreas(query, areaList) {
  const normalizedQuery = String(query ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  if (!normalizedQuery) return areaList.slice(0, 3);
  return areaList.map((area) => {
    const name = String(area.name ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    let score = 0;
    if (name === normalizedQuery) score = 100;
    else if (name.startsWith(normalizedQuery)) score = 80;
    else if (name.includes(normalizedQuery)) score = 60;
    return { area, score };
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).slice(0, 3).map(({ area }) => area);
}
export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src="/icons/parkly-app-icon.svg"
        alt="Parkly"
        className="h-12 w-12 rounded-2xl shadow-lg shadow-[#22c7e8]/20"
      />
      <span className="font-display text-2xl font-bold tracking-tight text-[#172033]">
        parkly
      </span>
    </div>
  );
}

export function Field({ label, type = "text", placeholder, name, required = true }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#213b59]">
        {label}
      </span>
      <input
        className={inputClassName}
        type={type}
        name={name}
        placeholder={placeholder}
        required={required}
      />
    </label>
  );
}

export function AuthLayout({ eyebrow, title, subtitle, children }) {
  return (
    <main className="min-h-screen bg-[#f5f9fc] lg:grid lg:grid-cols-[40%_60%]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#0b1f3a] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <Logo />
        <div className="relative z-10 max-w-lg pb-8">
          <h2 className="font-display text-5xl font-bold leading-[1.05] tracking-tight xl:text-6xl">
            Find your spot.
            <span className="mt-1 block text-[#52d7eb]">Keep moving.</span>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-8 text-[#b8c9dc]">
            Find, reserve, and manage your parking spot in just a few clicks.
          </p>
          <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
            {[
              ["01", "Find faster"],
              ["02", "Reserve ahead"],
              ["03", "Stay in control"],
            ].map(([number, label]) => (
              <div key={number} className="border-l border-[#22c7e8]/35 pl-3">
                <p className="text-xs font-bold text-[#52d7eb]">{number}</p>
                <p className="mt-1 text-sm text-[#d7e4f0]">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-sm text-[#8da5bf]">
          © 2026 Parkly. Parking made simple.
        </p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-12 lg:px-16">
        <div className="w-full max-w-[440px]">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#1677ff]">
            {eyebrow}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#10233f] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-[15px] text-[#647b95]">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}


