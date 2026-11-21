import React from "react";

export const inputClassName = "h-12 w-full rounded-xl border border-[#d8dde6] bg-white px-4 text-[15px] outline-none transition placeholder:text-[#98a2b3] focus:border-[#f27d4b] focus:ring-4 focus:ring-[#f27d4b]/10";
export const buttonClassName = "h-12 w-full rounded-xl bg-[#f27d4b] font-bold text-white shadow-lg shadow-[#f27d4b]/20 transition hover:bg-[#e46738]";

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
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#172033] text-lg text-white">
        P
      </span>
      <span className="font-display text-xl font-bold tracking-tight text-[#172033]">
        parkly
      </span>
    </div>
  );
}

export function Field({ label, type = "text", placeholder, name, required = true }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#344054]">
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
    <main className="min-h-screen lg:grid lg:grid-cols-[43%_57%]">
      <section className="relative hidden overflow-hidden bg-[#172033] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-36 -top-36 h-[500px] w-[500px] rounded-full border-[55px] border-[#f27d4b]/20" />
        <Logo />
        <div className="relative max-w-md pb-8">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-[#f8a078]">
            Parking, simplified
          </p>
          <h2 className="font-display text-5xl font-bold leading-[1.08] tracking-tight">
            Your spot is waiting.
          </h2>
          <p className="mt-6 text-lg leading-8 text-[#b9c1ce]">
            Book a convenient parking space in seconds and spend less time
            looking for one.
          </p>
        </div>
        <p className="relative text-sm text-[#98a2b3]">
          Ã‚Â© 2026 Parkly. Parking made simple.
        </p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-[470px]">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">
            {eyebrow}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#172033] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-[15px] text-[#667085]">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}


