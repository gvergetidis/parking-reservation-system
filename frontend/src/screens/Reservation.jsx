import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { inputClassName, Logo } from "../components/shared";
import { createReservation, getAvailableParkingSpots, getVehicles, startReservationPayment } from "../api";

export function Reservation({ facility, onBack }) {
  const [params] = useSearchParams();
  const date = params.get("date") || new Date().toISOString().slice(0, 10);
  const endDate = params.get("endDate") || date;
  const from = params.get("from") || "09:00";
  const to = params.get("to") || "12:00";
  const [form, setForm] = useState({ date, endDate, from, to, vehicleId: "", parkingSpotId: facility?.parkingSpots?.[0]?.id ?? "" });
  const [status, setStatus] = useState("");
  const [vehicles, setVehicles] = useState([]);
  const [availableSpots, setAvailableSpots] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const durationHours = Math.max(0, Math.ceil((new Date(`${form.endDate}T${form.to}`) - new Date(`${form.date}T${form.from}`)) / 3600000));
  const estimatedTotal = facility?.hourlyRate ? durationHours * Number(facility.hourlyRate) : null;

  useEffect(() => {
    if (!facility) return undefined;
    let active = true;
    setLoadingOptions(true);
    Promise.all([
      getVehicles(),
      getAvailableParkingSpots(facility.id, `${form.date}T${form.from}:00`, `${form.endDate}T${form.to}:00`),
    ]).then(([vehicleResponse, spotResponse]) => {
      if (!active) return;
      const loadedVehicles = Array.isArray(vehicleResponse) ? vehicleResponse : vehicleResponse?.content ?? [];
      const loadedSpots = Array.isArray(spotResponse) ? spotResponse : spotResponse?.content ?? [];
      setVehicles(loadedVehicles);
      setAvailableSpots(loadedSpots);
      setForm((current) => ({ ...current, vehicleId: current.vehicleId || loadedVehicles[0]?.id || "", parkingSpotId: loadedSpots.some((spot) => spot.id === Number(current.parkingSpotId)) ? current.parkingSpotId : loadedSpots[0]?.id || "" }));
    }).catch((error) => active && setStatus(`Could not load reservation options: ${error.message}`)).finally(() => active && setLoadingOptions(false));
    return () => { active = false; };
  }, [facility?.id, form.date, form.endDate, form.from, form.to]);
  if (!facility) return <main className="p-8">Facility not found.</main>;
  const update = (key, value) => setForm({ ...form, [key]: value });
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
      if (!reservation?.id) throw new Error("The server did not return a reservation ID.");
      setStatus("Preparing secure payment…");
      
      const payment = await startReservationPayment(reservation.id);
      if (!payment?.sessionUrl) throw new Error("The server did not return a Stripe Checkout URL.");


      window.location.assign(payment.sessionUrl);
    }
    catch (error) {
      setStatus(error.message);
    }
  };
  return <main className="min-h-screen bg-[#f6f7f9]">
    <header className="border-b border-[#e7e9ee] bg-white"><div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5"><Logo /><button onClick={onBack} className="text-sm font-bold text-[#e46738]">← Back to facility</button></div></header>
    <div className="mx-auto max-w-3xl px-6 py-10"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">RESERVE A SPACE</p><h1 className="mt-3 font-display text-4xl font-bold">{facility.name}</h1><p className="mt-2 text-[#667085]">Your selected date and time have been carried over from your search.</p>
      <form onSubmit={submit} className="mt-8 rounded-3xl border border-[#e7e9ee] bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2"><label><span className="mb-2 block text-sm font-semibold">Date</span><input type="date" value={form.date} onChange={e => update("date", e.target.value)} className={inputClassName} required /></label><label><span className="mb-2 block text-sm font-semibold">Vehicle</span><select value={form.vehicleId} onChange={e => update("vehicleId", e.target.value)} className={inputClassName} required disabled={loadingOptions}><option value="">{loadingOptions ? "Loading your vehicles…" : "Select your vehicle"}</option>{vehicles.map(vehicle => <option key={vehicle.id} value={vehicle.id}>{vehicle.licensePlate}</option>)}</select></label><label><span className="mb-2 block text-sm font-semibold">Start time</span><input type="time" value={form.from} onChange={e => update("from", e.target.value)} className={inputClassName} required /></label><label><span className="mb-2 block text-sm font-semibold">End time</span><input type="time" value={form.to} onChange={e => update("to", e.target.value)} className={inputClassName} required /></label><label className="sm:col-span-2"><span className="mb-2 block text-sm font-semibold">Available parking spot</span><select value={form.parkingSpotId} onChange={e => update("parkingSpotId", e.target.value)} className={inputClassName} required disabled={loadingOptions || availableSpots.length === 0}><option value="">{loadingOptions ? "Checking available spots…" : availableSpots.length ? "Select an available spot" : "No spots available for this time"}</option>{availableSpots.map(spot => <option key={spot.id} value={spot.id}>{spot.name}</option>)}</select></label></div>
        {estimatedTotal !== null && durationHours > 0 && <div className="mt-6 flex items-center justify-between rounded-xl bg-[#fff8f4] p-4 text-sm"><span className="text-[#667085]">€{Number(facility.hourlyRate).toFixed(2)}/hour × {durationHours} hour{durationHours === 1 ? "" : "s"}</span><strong className="text-lg text-[#172033]">€{estimatedTotal.toFixed(2)}</strong></div>}
        <button disabled={loadingOptions || !vehicles.length || !availableSpots.length} className="mt-7 h-12 w-full rounded-xl bg-[#f27d4b] font-bold text-white hover:bg-[#e46738] disabled:cursor-not-allowed disabled:opacity-50">Confirm reservation</button>{status && <p className="mt-4 text-center text-sm text-[#667085]">{status}</p>}
      </form>
    </div>
  </main>;
}
