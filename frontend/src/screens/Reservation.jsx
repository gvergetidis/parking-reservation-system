import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { inputClassName, Logo } from "../components/shared";
import {
  createReservation,
  getAvailableParkingSpots,
  getVehicles,
  startReservationPayment,
} from "../api";

const localDate = (value = new Date()) =>
  `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
const localTime = (value = new Date()) =>
  `${String(value.getHours()).padStart(2, "0")}:${String(value.getMinutes()).padStart(2, "0")}`;
const nextHour = () => {
  const value = new Date();
  value.setHours(value.getHours() + 1, 0, 0, 0);
  return value;
};

export function Reservation({ facility, onBack }) {
  const [params] = useSearchParams();
  const date = params.get("date") || localDate();
  const [form, setForm] = useState({
    date,
    endDate: params.get("endDate") || date,
    from: params.get("from") || localTime(nextHour()),
    to:
      params.get("to") || localTime(new Date(Date.now() + 2 * 60 * 60 * 1000)),
    vehicleId: "",
    parkingSpotId: facility?.parkingSpots?.[0]?.id ?? "",
  });
  const [status, setStatus] = useState("");
  const [vehicles, setVehicles] = useState([]);
  const [availableSpots, setAvailableSpots] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const durationHours = Math.max(
    0,
    Math.ceil(
      (new Date(`${form.endDate}T${form.to}`) -
        new Date(`${form.date}T${form.from}`)) /
        3600000,
    ),
  );
  const estimatedTotal = facility?.hourlyRate
    ? durationHours * Number(facility.hourlyRate)
    : null;

  useEffect(() => {
    if (!facility) return undefined;
    let active = true;
    setLoadingOptions(true);
    Promise.all([
      getVehicles(),
      getAvailableParkingSpots(
        facility.id,
        `${form.date}T${form.from}:00`,
        `${form.endDate}T${form.to}:00`,
      ),
    ])
      .then(([vehicleResponse, spotResponse]) => {
        if (!active) return;
        const loadedVehicles = Array.isArray(vehicleResponse)
          ? vehicleResponse
          : (vehicleResponse?.content ?? []);
        const loadedSpots = Array.isArray(spotResponse)
          ? spotResponse
          : (spotResponse?.content ?? []);
        setVehicles(loadedVehicles);
        setAvailableSpots(loadedSpots);
        setForm((current) => ({
          ...current,
          vehicleId: current.vehicleId || loadedVehicles[0]?.id || "",
          parkingSpotId: loadedSpots.some(
            (spot) => spot.id === Number(current.parkingSpotId),
          )
            ? current.parkingSpotId
            : loadedSpots[0]?.id || "",
        }));
      })
      .catch(
        (error) =>
          active &&
          setStatus(`Could not load reservation options: ${error.message}`),
      )
      .finally(() => active && setLoadingOptions(false));
    return () => {
      active = false;
    };
  }, [facility?.id, form.date, form.endDate, form.from, form.to]);

  if (!facility) return <main className="p-8">Facility not found.</main>;
  const update = (key, value) =>
    setForm((current) =>
      key === "date"
        ? {
            ...current,
            date: value,
            endDate: current.endDate === current.date ? value : current.endDate,
          }
        : { ...current, [key]: value },
    );
  const submit = async (event) => {
    event.preventDefault();
    setStatus("Saving reservation…");
    try {
      const reservation = await createReservation({
        startDateTime: `${form.date}T${form.from}:00`,
        endDateTime: `${form.endDate}T${form.to}:00`,
        vehicle_id: Number(form.vehicleId),
        parkingSpot_id: Number(form.parkingSpotId),
      });
      if (!reservation?.id)
        throw new Error("The server did not return a reservation ID.");
      setStatus("Preparing secure payment…");
      const payment = await startReservationPayment(reservation.id);
      if (!payment?.sessionUrl)
        throw new Error("The server did not return a Stripe Checkout URL.");
      window.location.assign(payment.sessionUrl);
    } catch (error) {
      setStatus(error.message);
    }
  };

  return (
    <main className="min-h-screen bg-[#f3f8fc] text-[#10233f]">
      <header className="border-b border-[#dfe8f1] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <Logo />
          <button onClick={onBack} className="text-sm font-bold text-[#1677ff]">
            ← Back to facility
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1677ff]">
          RESERVE A SPACE
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold">
          {facility.name}
        </h1>
        <p className="mt-2 text-[#647b95]">
          Select the date and time for the reservation.
        </p>
        <form
          onSubmit={submit}
          className="mt-8 rounded-3xl border border-[#dfe8f1] bg-white p-6 shadow-[0_16px_40px_rgba(16,35,63,0.06)] sm:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              <span className="mb-2 block text-sm font-semibold">
                Start date
              </span>
              <input
                type="date"
                min={localDate()}
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
                className={inputClassName}
                required
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-semibold">End date</span>
              <input
                type="date"
                min={form.date || localDate()}
                value={form.endDate}
                onChange={(e) => update("endDate", e.target.value)}
                className={inputClassName}
                required
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-semibold">
                Start time
              </span>
              <input
                type="time"
                value={form.from}
                onChange={(e) => update("from", e.target.value)}
                className={inputClassName}
                required
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-semibold">End time</span>
              <input
                type="time"
                value={form.to}
                onChange={(e) => update("to", e.target.value)}
                className={inputClassName}
                required
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-semibold">Vehicle</span>
              <select
                value={form.vehicleId}
                onChange={(e) => update("vehicleId", e.target.value)}
                className={inputClassName}
                required
                disabled={loadingOptions}
              >
                <option value="">
                  {loadingOptions
                    ? "Loading your vehicles…"
                    : "Select your vehicle"}
                </option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.licensePlate}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="mb-2 block text-sm font-semibold">
                Available parking spot
              </span>
              <select
                value={form.parkingSpotId}
                onChange={(e) => update("parkingSpotId", e.target.value)}
                className={inputClassName}
                required
                disabled={loadingOptions || availableSpots.length === 0}
              >
                <option value="">
                  {loadingOptions
                    ? "Checking available spots…"
                    : availableSpots.length
                      ? "Select an available spot"
                      : "No spots available for this time"}
                </option>
                {availableSpots.map((spot) => (
                  <option key={spot.id} value={spot.id}>
                    Floor {spot.floor} · Row {spot.row} · Spot {spot.spot}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {estimatedTotal !== null && durationHours > 0 && (
            <div className="mt-6 rounded-2xl bg-[#e8f8fc] p-5 ring-1 ring-[#b9e8f1]">
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#647b95]">Hourly rate:</span>
                  <strong className="text-[#243b5a]">
                    €{Number(facility.hourlyRate).toFixed(2)} / hour
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#647b95]">Duration:</span>
                  <strong className="text-[#243b5a]">
                    {durationHours} hour{durationHours === 1 ? "" : "s"}
                  </strong>
                </div>
                <div className="flex items-center justify-between border-t border-[#b9e8f1] pt-3 text-base">
                  <strong className="text-[#10233f]">Total price:</strong>
                  <strong className="text-xl text-[#10233f]">
                    €{estimatedTotal.toFixed(2)}
                  </strong>
                </div>
              </div>
            </div>
          )}
          <button
            disabled={
              loadingOptions || !vehicles.length || !availableSpots.length
            }
            className="mt-7 h-12 w-full rounded-xl bg-[#1677ff] font-bold text-white shadow-lg shadow-[#1677ff]/20 transition hover:bg-[#0d5ed1] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Pay
          </button>
          {status && (
            <p className="mt-4 text-center text-sm text-[#647b95]">{status}</p>
          )}
        </form>
      </div>
    </main>
  );
}
