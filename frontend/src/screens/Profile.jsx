import React from "react";
import { Link } from "react-router-dom";
import { Logo } from "../components/shared";

export function Profile({ user, onLogout }) {
  const fullName =
    [user?.fname, user?.lname].filter(Boolean).join(" ") ||
    user?.username ||
    "Parkly user";
  const initials =
    [user?.fname?.[0], user?.lname?.[0]].filter(Boolean).join("") ||
    user?.username?.[0] ||
    "U";

  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <nav className="flex items-center gap-3 text-sm font-bold">
            <Link
              to="/dashboard"
              className="rounded-xl px-3 py-2 text-[#667085] hover:text-[#e46738]"
            >
              Dashboard
            </Link>
            <button
              onClick={onLogout}
              className="rounded-xl border border-[#d8dde6] px-4 py-2 text-[#344054]"
            >
              Log out
            </button>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-6 py-10 lg:px-10 lg:py-14">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">
          ACCOUNT
        </p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[#172033]">
          Your profile
        </h1>
        <p className="mt-3 text-base text-[#667085]">
          Manage your Parkly account details.
        </p>

        <section className="mt-9 overflow-hidden rounded-3xl border border-[#e7e9ee] bg-white shadow-sm">
          <div className="bg-[#172033] px-6 py-8 text-white sm:px-8">
            <div className="flex items-center gap-5">
              <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-[#f8a078] text-2xl font-bold text-[#172033] ring-4 ring-white/10">
                {initials.toUpperCase()}
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold">{fullName}</h2>
                <p className="mt-1 text-[#b9c1ce]">
                  {user?.role === "ADMIN" ? "Administrator" : "Parkly member"}
                </p>
              </div>
            </div>
          </div>
          <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
            <Info label="First name" value={user?.fname} />
            <Info label="Last name" value={user?.lname} />
            <Info label="Username" value={user?.username} />
            <Info label="Email address" value={user?.email} />
          </div>
        </section>
      </div>
    </main>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-2xl bg-[#f6f7f9] px-4 py-4">
      <p className="text-xs font-bold uppercase tracking-wide text-[#98a2b3]">
        {label}
      </p>
      <p className="mt-2 font-semibold text-[#172033]">{value || "—"}</p>
    </div>
  );
}
