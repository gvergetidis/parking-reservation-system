import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createVehicle, getVehicles } from "../api";
import { Logo, inputClassName } from "../components/shared";

export function Vehicles({ onLogout }) {
  const [vehicles, setVehicles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadVehicles = () =>
    getVehicles()
      .then((result) =>
        setVehicles(Array.isArray(result) ? result : (result?.content ?? [])),
      )
      .catch((e) => setError(e.message));
  useEffect(() => {
    loadVehicles();
  }, []);

  async function addVehicle(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const created = await createVehicle({
        licensePlate: new FormData(event.currentTarget).get("licensePlate"),
      });
      setVehicles((current) => [...current, created]);
      setShowModal(false);
      event.currentTarget.reset();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <nav className="flex items-center gap-5 text-sm font-bold">
            <Link
              to="/dashboard"
              className="text-[#667085] hover:text-[#e46738]"
            >
              Dashboard
            </Link>
            <span className="text-[#e46738]">My vehicles</span>
            <button
              onClick={onLogout}
              className="rounded-xl border border-[#d8dde6] px-4 py-2 text-[#344054]"
            >
              Log out
            </button>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-6 py-10 lg:px-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">
              YOUR ACCOUNT
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold">
              My vehicles
            </h1>
            <p className="mt-2 text-[#667085]">
              Manage the vehicles you use for your reservations.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="rounded-xl bg-[#f27d4b] px-5 py-3 font-bold text-white hover:bg-[#e46738]"
          >
            + Add vehicle
          </button>
        </div>
        {error && (
          <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}
        <section className="mt-8 space-y-3">
          {vehicles.length ? (
            vehicles.map((vehicle) => (
              <article
                key={vehicle.id}
                className="flex items-center justify-between rounded-2xl border border-[#e7e9ee] bg-white p-5 shadow-sm"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[#98a2b3]">
                    Vehicle
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold">
                    {vehicle.licensePlate}
                  </h2>
                </div>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                  Active
                </span>
              </article>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-[#d8dde6] bg-white p-10 text-center text-sm text-[#667085]">
              You have no vehicles yet. Add one to make booking faster.
            </div>
          )}
        </section>
      </div>
      {showModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#172033]/50 px-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold">
                  Add a vehicle
                </h2>
                <p className="mt-1 text-sm text-[#667085]">
                  Enter the vehicle license plate.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-2xl text-[#98a2b3]"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <form onSubmit={addVehicle} className="mt-6">
              <label>
                <span className="mb-2 block text-sm font-semibold text-[#344054]">
                  License plate
                </span>
                <input
                  name="licensePlate"
                  className={inputClassName}
                  placeholder="ABC-1234"
                  required
                />
              </label>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="h-12 flex-1 rounded-xl border border-[#d8dde6] font-bold text-[#344054]"
                >
                  Cancel
                </button>
                <button
                  disabled={saving}
                  className="h-12 flex-1 rounded-xl bg-[#f27d4b] font-bold text-white disabled:opacity-50"
                >
                  {saving ? "Adding…" : "Add vehicle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
