import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { divIcon } from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./tailwind.css";
import {
  createArea,
  createParkingFacility,
  getAreas,
  getParkingFacilities,
  getCurrentUser,
  saveToken,
  signIn,
  signUp,
} from "./api";

const inputClassName =
  "h-12 w-full rounded-xl border border-[#d8dde6] bg-white px-4 text-[15px] outline-none transition placeholder:text-[#98a2b3] focus:border-[#f27d4b] focus:ring-4 focus:ring-[#f27d4b]/10";
const buttonClassName =
  "h-12 w-full rounded-xl bg-[#f27d4b] font-bold text-white shadow-lg shadow-[#f27d4b]/20 transition hover:bg-[#e46738]";
const areas = ["Athens", "Thessaloniki", "Piraeus", "Marousi"];

const recentReservations = [
  {
    facility: "Central Square Parking",
    area: "Downtown",
    date: "18 Nov 2026",
    time: "09:00 - 12:00",
    spot: "A-24",
  },
  {
    facility: "Riverside Garage",
    area: "Riverside",
    date: "11 Nov 2026",
    time: "18:30 - 21:00",
    spot: "B-08",
  },
  {
    facility: "Market Street Lot",
    area: "Market District",
    date: "03 Nov 2026",
    time: "10:00 - 14:00",
    spot: "C-12",
  },
];

const mockParking = [
  {
    id: 1,
    name: "Acropolis Central Parking",
    address: "12 Dionysiou Areopagitou, Athens",
    position: [37.9708, 23.7286],
    price: "€2.50 / hour",
    spaces: 12,
  },
  {
    id: 2,
    name: "Syntagma Garage",
    address: "8 Filellinon Street, Athens",
    position: [37.9755, 23.7351],
    price: "€3.00 / hour",
    spaces: 4,
  },
  {
    id: 3,
    name: "Monastiraki Park",
    address: "21 Ermou Street, Athens",
    position: [37.9766, 23.7257],
    price: "€2.20 / hour",
    spaces: 0,
  },
  {
    id: 4,
    name: "Kolonaki Parking",
    address: "4 Skoufa Street, Athens",
    position: [37.9797, 23.7382],
    price: "€3.40 / hour",
    spaces: 8,
  },
];

function Logo() {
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

function Field({ label, type = "text", placeholder, name, required = true }) {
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

function AuthLayout({ eyebrow, title, subtitle, children }) {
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
          © 2026 Parkly. Parking made simple.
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

function Login({ onRegister, onLogin }) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const token = await signIn(
        Object.fromEntries(new FormData(event.currentTarget).entries())
      );
      saveToken(token);
      onLogin();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <AuthLayout
      eyebrow="WELCOME BACK"
      title="Sign in to your account"
      subtitle="Reserve your spot before you arrive."
    >
      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <Field
          label="Username or email"
          name="username"
          placeholder="you@example.com"
        />
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-[#344054]">
            Password
          </span>
          <div className="relative">
            <input
              className={`${inputClassName} pr-20`}
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#667085]"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </label>
        {error && (
          <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          className={buttonClassName}
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="mt-8 text-center text-sm text-[#667085]">
        New to Parkly?{" "}
        <button
          onClick={onRegister}
          className="font-bold text-[#e46738] hover:underline"
        >
          Create an account
        </button>
      </p>
    </AuthLayout>
  );
}

function Register({ onLogin }) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);
    const user = Object.fromEntries(
      new FormData(event.currentTarget).entries()
    );
    delete user.terms;
    try {
      const response = await signUp(user);
      if (!response) throw new Error("That username is already in use.");
      setSuccess("Account created successfully. You can now sign in.");
      event.currentTarget.reset();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <AuthLayout
      eyebrow="GET STARTED"
      title="Create your account"
      subtitle="Find a better place to park, every time."
    >
      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" name="fname" placeholder="Alex" />
          <Field label="Last name" name="lname" placeholder="Morgan" />
        </div>
        <Field
          label="Email address"
          type="email"
          name="email"
          placeholder="you@example.com"
        />
        <Field label="Username" name="username" placeholder="alexmorgan" />
        <Field
          label="Password"
          type="password"
          name="password"
          placeholder="At least 8 characters"
        />
        <label className="flex items-start gap-2 pt-1 text-xs leading-5 text-[#667085]">
          <input
            required
            name="terms"
            type="checkbox"
            className="mt-1 h-4 w-4 accent-[#f27d4b]"
          />
          I agree to the Terms of Service and Privacy Policy.
        </label>
        {error && (
          <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {success && (
          <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
            {success}
          </p>
        )}
        <button
          className={buttonClassName}
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="mt-7 text-center text-sm text-[#667085]">
        Already have an account?{" "}
        <button
          onClick={onLogin}
          className="font-bold text-[#e46738] hover:underline"
        >
          Sign in
        </button>
      </p>
    </AuthLayout>
  );
}

function AdminPage({ areas, onAddArea, onAddFacility, onBack, onLogout }) {
  const [areaName, setAreaName] = useState("");
  const [facility, setFacility] = useState({
    name: "",
    telephone: "",
    email: "",
    areaId: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submitArea(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      await onAddArea({ name: areaName.trim() });
      setAreaName("");
      setMessage("Area added successfully.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }
  async function submitFacility(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      await onAddFacility({
        ...facility,
        areaId: Number(facility.areaId),
        parkingSpots: [],
      });
      setFacility({ name: "", telephone: "", email: "", areaId: "" });
      setMessage("Facility added successfully.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }
  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <div className="flex items-center gap-5">
            <button
              onClick={onBack}
              className="text-sm font-bold text-[#e46738]"
            >
              Back to dashboard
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
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">
          ADMINISTRATION
        </p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[#172033]">
          Manage parking locations
        </h1>
        <p className="mt-3 text-base text-[#667085]">
          Add areas and connect parking facilities to them.
        </p>
        {(message || error) && (
          <p
            className={`mt-6 rounded-xl p-4 text-sm ${
              error ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
            }`}
          >
            {error || message}
          </p>
        )}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={submitArea}
            className="rounded-3xl border border-[#e7e9ee] bg-white p-6 shadow-sm sm:p-8"
          >
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#e46738]">
              Areas
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold">
              Add a new area
            </h2>
            <label className="mt-6 block">
              <span className="mb-2 block text-sm font-semibold text-[#344054]">
                Area name
              </span>
              <input
                className={inputClassName}
                value={areaName}
                onChange={(e) => setAreaName(e.target.value)}
                placeholder="e.g. Downtown"
                required
              />
            </label>
            <button className={`${buttonClassName} mt-6`} type="submit">
              Add area
            </button>
            <div className="mt-6 flex flex-wrap gap-2">
              {areas.map((area) => (
                <span
                  key={area.id}
                  className="rounded-full bg-[#fff1eb] px-3 py-1.5 text-xs font-bold text-[#c6532b]"
                >
                  {area.name}
                </span>
              ))}
            </div>
          </form>
          <form
            onSubmit={submitFacility}
            className="rounded-3xl border border-[#e7e9ee] bg-white p-6 shadow-sm sm:p-8"
          >
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#e46738]">
              Facilities
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold">
              Add a parking facility
            </h2>
            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#344054]">
                  Facility name
                </span>
                <input
                  className={inputClassName}
                  value={facility.name}
                  onChange={(e) =>
                    setFacility({ ...facility, name: e.target.value })
                  }
                  placeholder="e.g. Central Square Parking"
                  required
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-[#344054]">
                    Telephone
                  </span>
                  <input
                    className={inputClassName}
                    value={facility.telephone}
                    onChange={(e) =>
                      setFacility({ ...facility, telephone: e.target.value })
                    }
                    placeholder="210 555 0123"
                    required
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-[#344054]">
                    Email
                  </span>
                  <input
                    className={inputClassName}
                    type="email"
                    value={facility.email}
                    onChange={(e) =>
                      setFacility({ ...facility, email: e.target.value })
                    }
                    placeholder="hello@example.com"
                    required
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#344054]">
                  Area
                </span>
                <select
                  className={inputClassName}
                  value={facility.areaId}
                  onChange={(e) =>
                    setFacility({ ...facility, areaId: e.target.value })
                  }
                  required
                >
                  <option value="">Select an area</option>
                  {areas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button
              className={`${buttonClassName} mt-6`}
              type="submit"
              disabled={!areas.length}
            >
              Add facility
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

function AdminManagement({ onAddArea, onAddFacility, onBack, onLogout }) {
  const [areas, setAreas] = useState([]);
  const [facilities, setFacilities] = useState([]);

  useEffect(() => {
    Promise.all([
      getAreas(),
      getParkingFacilities()
    ]).then(([loadedAreas, loadedFacilities]) => {
      setAreas(loadedAreas);
      setFacilities(loadedFacilities);
    });
  }, []);
  
  const [modal, setModal] = useState(null);
  const [areaName, setAreaName] = useState("");
  const [facility, setFacility] = useState({ name: "", telephone: "", email: "", areaId: "" });
  const submit = async (event) => {
    event.preventDefault();
    if (modal === "area") { const saved = await onAddArea({ name: areaName }); setAreas(current => [...current, saved]); setAreaName(""); }
    else { const saved = await onAddFacility({ ...facility, areaId: Number(facility.areaId), parkingSpots: [] }); setFacilities(current => [...current, saved]); setFacility({ name: "", telephone: "", email: "", areaId: "" }); }
    setModal(null);
  };
  return(
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <div className="flex gap-4">
            <button onClick={onBack} className="text-sm font-bold text-[#e46738]">
              Back to dashboard
            </button>
            <button
              onClick={onLogout}
              className="rounded-xl border px-4 py-2 text-sm font-bold"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">
          ADMINISTRATION
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold">
          Manage parking locations
        </h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">Areas</h2>
              <button
                onClick={() => setModal("area")}
                className="rounded-xl bg-[#f27d4b] px-4 py-2 text-sm font-bold text-white"
              >
                + Add area
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {areas.map((a) => (
                <article
                  key={a.id}
                  className="rounded-2xl border bg-white p-5 shadow-sm"
                >
                  <p className="text-xs font-bold uppercase text-[#e46738]">Area</p>
                  <h3 className="mt-2 font-display text-xl font-bold">{a.name}</h3>
                </article>
              ))}
            </div>
          </section>
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">
                Parking facilities
              </h2>
              <button
                onClick={() => setModal("facility")}
                className="rounded-xl bg-[#f27d4b] px-4 py-2 text-sm font-bold text-white"
              >
                + Add facility
              </button>
            </div>
            <div className="space-y-4">
              {facilities.map((f) => (
                <article
                  key={f.id || f.name}
                  className="rounded-2xl border bg-white p-5 shadow-sm"
                >
                  <p className="text-xs font-bold uppercase text-[#e46738]">
                    Parking facility
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold">{f.name}</h3>
                  <p className="mt-2 text-sm text-[#667085]">{f.email}</p>
                  <p className="text-sm text-[#667085]">{f.telephone}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
      {modal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#172033]/50 px-6">
          <form
            onSubmit={submit}
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">
                {modal === "area" ? "Add area" : "Add parking facility"}
              </h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="text-2xl text-[#667085]"
              >
                ×
              </button>
            </div>
            {modal === "area" ? (
              <label className="mt-6 block">
                <span className="mb-2 block text-sm font-semibold">Area name</span>
                <input
                  autoFocus
                  className={inputClassName}
                  value={areaName}
                  onChange={(e) => setAreaName(e.target.value)}
                  placeholder="e.g. Downtown"
                  required
                />
              </label>
            ) : (
              <div className="mt-6 space-y-4">
                <input
                  autoFocus
                  className={inputClassName}
                  value={facility.name}
                  onChange={(e) =>
                    setFacility({ ...facility, name: e.target.value })
                  }
                  placeholder="Facility name"
                  required
                />
                <input
                  className={inputClassName}
                  value={facility.telephone}
                  onChange={(e) =>
                    setFacility({ ...facility, telephone: e.target.value })
                  }
                  placeholder="Telephone"
                  required
                />
                <input
                  className={inputClassName}
                  type="email"
                  value={facility.email}
                  onChange={(e) =>
                    setFacility({ ...facility, email: e.target.value })
                  }
                  placeholder="Email"
                  required
                />
                <select
                  className={inputClassName}
                  value={facility.areaId}
                  onChange={(e) =>
                    setFacility({ ...facility, areaId: e.target.value })
                  }
                  required
                >
                  <option value="">Select an area</option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <button className={`${buttonClassName} mt-6`} type="submit">
              {modal === "area" ? "Add area" : "Add facility"}
            </button>
          </form>
        </div>
      )}
    </main>
);
}

function Dashboard({ onLogout, onSearchParking, onAdmin, isAdmin }) {
  const [area, setArea] = useState("");
  const validArea = areas.includes(area);
  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <div className="flex items-center gap-3">
            {isAdmin && <button
              onClick={onAdmin}
              className="rounded-xl bg-[#fff1eb] px-4 py-2 text-sm font-bold text-[#c6532b]"
            >
              Admin
            </button>}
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
              if (validArea) onSearchParking(area);
            }}
            className="mt-8 grid gap-4 rounded-2xl bg-white p-4 text-[#172033] sm:grid-cols-[1fr_auto]"
          >
            <label>
              <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#667085]">
                Search an area
              </span>
              <input
                list="parking-areas"
                value={area}
                onChange={(event) => setArea(event.target.value)}
                className={inputClassName}
                placeholder="Type Athens"
              />
              <datalist id="parking-areas">
                {areas.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </label>
            <button
              disabled={!validArea}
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
                  {reservation.area} · Spot {reservation.spot}
                </p>
                <p className="mt-5 border-t border-[#eef0f3] pt-4 text-sm text-[#667085]">
                  {reservation.date} · {reservation.time}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function parkingIcon(parking) {
  return divIcon({
    className: "parking-pin-container",
    html: `<span class="parking-pin ${
      parking.spaces ? "parking-pin--available" : "parking-pin--full"
    }">${parking.id}</span>`,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
  });
}

function ParkingMap() {
  return (
    <MapContainer
      center={[37.9751, 23.7319]}
      zoom={15}
      scrollWheelZoom
      className="h-[520px] w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {mockParking.map((parking) => (
        <Marker
          key={parking.id}
          position={parking.position}
          icon={parkingIcon(parking)}
        >
          <Popup>
            <strong>{parking.name}</strong>
            <br />
            {parking.price}
            <br />
            {parking.spaces ? `${parking.spaces} spaces available` : "Full"}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

function ParkingCard({ parking }) {
  const isAvailable = parking.spaces > 0;
  return (
    <article className="rounded-2xl border border-[#e7e9ee] bg-white p-5 shadow-sm">
      <div className="flex gap-4">
        <span
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${
            isAvailable ? "bg-[#f27d4b]" : "bg-[#667085]"
          }`}
        >
          {parking.id}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-[#172033]">
                {parking.name}
              </h3>
              <p className="mt-1 text-sm text-[#667085]">{parking.address}</p>
            </div>
            <strong className="whitespace-nowrap text-sm">
              {parking.price}
            </strong>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                isAvailable
                  ? "bg-green-50 text-green-700"
                  : "bg-[#eef0f3] text-[#667085]"
              }`}
            >
              {isAvailable ? `${parking.spaces} spaces available` : "FULL"}
            </span>
            <button
              disabled={!isAvailable}
              className="text-sm font-bold text-[#e46738] disabled:text-[#98a2b3]"
            >
              {isAvailable ? "View spaces" : "Unavailable"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function ParkingResults({ area, onBack }) {
  const [filters, setFilters] = useState({ area, from: "09:00", to: "12:00" });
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
          Parking in {filters.area}
        </h1>
        <section className="mt-7 grid gap-4 rounded-2xl border border-[#e7e9ee] bg-white p-5 shadow-sm md:grid-cols-[1.5fr_1fr_1fr_auto]">
          <label>
            <span className="mb-2 block text-xs font-bold uppercase text-[#667085]">
              Area
            </span>
            <select
              value={filters.area}
              onChange={(event) =>
                setFilters({ ...filters, area: event.target.value })
              }
              className={inputClassName}
            >
              {areas.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-2 block text-xs font-bold uppercase text-[#667085]">
              From
            </span>
            <input
              type="time"
              value={filters.from}
              onChange={(event) =>
                setFilters({ ...filters, from: event.target.value })
              }
              className={inputClassName}
            />
          </label>
          <label>
            <span className="mb-2 block text-xs font-bold uppercase text-[#667085]">
              To
            </span>
            <input
              type="time"
              value={filters.to}
              onChange={(event) =>
                setFilters({ ...filters, to: event.target.value })
              }
              className={inputClassName}
            />
          </label>
          <button className="mt-6 h-12 rounded-xl bg-[#172033] px-6 font-bold text-white">
            Update search
          </button>
        </section>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <section className="overflow-hidden rounded-3xl border border-[#d8dde6] shadow-sm">
            <ParkingMap />
          </section>
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">
                Parking locations
              </h2>
              <span className="text-sm text-[#667085]">
                {filters.from}–{filters.to}
              </span>
            </div>
            <div className="space-y-4">
              {mockParking.map((parking) => (
                <ParkingCard key={parking.id} parking={parking} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function App() {
  const [screen, setScreen] = useState("login");
  const [selectedArea, setSelectedArea] = useState("Athens");
  const [isAdmin, setIsAdmin] = useState(false);
  if (screen === "admin")
    return (
      <AdminManagement
        onAddArea={createArea}
        onAddFacility={createParkingFacility}
        onBack={() => setScreen("dashboard")}
        onLogout={() => setScreen("login")}
      />
    );
  if (screen === "results")
    return (
      <ParkingResults
        area={selectedArea}
        onBack={() => setScreen("dashboard")}
      />
    );
  if (screen === "dashboard")
    return (
      <Dashboard
        onLogout={() => setScreen("login")}
        onSearchParking={(area) => {
          setSelectedArea(area);
          setScreen("results");
        }}
        isAdmin={isAdmin}
        onAdmin={() => isAdmin && setScreen("admin")}
      />
    );
  return screen === "login" ? (
    <Login
      onRegister={() => setScreen("register")}
      onLogin={async () => { const user = await getCurrentUser(); setIsAdmin(user.role === "ADMIN"); setScreen("dashboard"); }}
    />
  ) : (
    <Register onLogin={() => setScreen("login")} />
  );
}

createRoot(document.getElementById("root")).render(<App />);
