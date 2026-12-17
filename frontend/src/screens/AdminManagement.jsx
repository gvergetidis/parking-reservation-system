import React, { useEffect, useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMapEvents,
} from "react-leaflet";
import {
  createArea,
  createParkingFacility,
  getAreas,
  getParkingFacilities,
} from "../api";
import { Logo, inputClassName, buttonClassName } from "../components/shared";
import { LocationPicker } from "../components/Parking";
export function AdminPage({
  areas,
  onAddArea,
  onAddFacility,
  onBack,
  onLogout,
}) {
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
    <main className="min-h-screen bg-[#eef5fa]">
      <header className="border-b border-[#dfe8f1] bg-white">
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

export function AdminManagement({
  onAddArea,
  onAddFacility,
  onUploadFacilityImage,
  onBack,
  onLogout,
}) {
  const [areas, setAreas] = useState([]);
  const [facilities, setFacilities] = useState([]);

  useEffect(() => {
    Promise.all([getAreas(), getParkingFacilities()]).then(
      ([loadedAreas, loadedFacilities]) => {
        setAreas(loadedAreas);
        setFacilities(loadedFacilities);
      },
    );
  }, []);

  const [modal, setModal] = useState(null);
  const [areaName, setAreaName] = useState("");
  const [facility, setFacility] = useState({
    name: "",
    telephone: "",
    email: "",
    latitude: "",
    longitude: "",
    hourlyRate: "",
    areaId: "",
    floor: "",
    rows: "",
    columns: "",
    image: null,
  });
  const generateParkingSpots = (floorCount, rows, columns) => {
    const parkingSpots = [];
    for (let floor = 1; floor <= floorCount; floor += 1) {
      for (let row = 0; row < rows; row += 1) {
        for (let column = 1; column <= columns; column += 1) {
          parkingSpots.push({ floor, row: row + 1, spot: column });
        }
      }
    }
    return parkingSpots;
  };
  const submit = async (event) => {
    event.preventDefault();
    if (modal === "area") {
      const saved = await onAddArea({ name: areaName });
      setAreas((current) => [...current, saved]);
      setAreaName("");
    } else {
      const floors = Number(facility.floor);
      const rows = Number(facility.rows);
      const columns = Number(facility.columns);
      if (
        ![floors, rows, columns].every(Number.isInteger) ||
        floors < 1 ||
        rows < 1 ||
        columns < 1
      ) {
        return;
      }
      const {
        rows: _rows,
        columns: _columns,
        floor: _floor,
        ...facilityData
      } = facility;
      const saved = await onAddFacility({
        ...facilityData,
        latitude: Number(facility.latitude),
        longitude: Number(facility.longitude),
        areaId: Number(facility.areaId),
        parkingSpots: generateParkingSpots(floors, rows, columns),
      });
      if (facility.image) await onUploadFacilityImage(saved.id, facility.image);
      setFacilities((current) => [...current, saved]);
      setFacility({
        name: "",
        telephone: "",
        email: "",
        latitude: "",
        longitude: "",
        hourlyRate: "",
        areaId: "",
        floor: "",
        rows: "",
        columns: "",
        image: null,
      });
    }
    setModal(null);
  };
  return (
    <main className="min-h-screen bg-[#f6f7f9]">
      <header className="border-b border-[#e7e9ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <div className="flex gap-4">
            <button
              onClick={onBack}
              className="text-sm font-bold text-[#1677ff]"
            >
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
                className="rounded-xl bg-[#1677ff] px-4 py-2 text-sm font-bold text-white shadow-lg shadow-[#1677ff]/20 hover:bg-[#0f63d8]"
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
                  <p className="text-xs font-bold uppercase text-[#e46738]">
                    Area
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold">
                    {a.name}
                  </h3>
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
                className="rounded-xl bg-[#1677ff] px-4 py-2 text-sm font-bold text-white shadow-lg shadow-[#1677ff]/20 hover:bg-[#0f63d8]"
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
                  <h3 className="mt-2 font-display text-xl font-bold">
                    {f.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#667085]">{f.email}</p>
                  <p className="text-sm text-[#667085]">{f.telephone}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
      {modal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#eef5fa] px-4 py-6 sm:px-8 lg:px-12">
          <form
            onSubmit={submit}
            className="mx-auto w-full max-w-5xl rounded-3xl border border-[#dfe8f1] bg-white p-5 shadow-sm sm:p-8 lg:p-10"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">
                {modal === "area" ? "Add area" : "Add parking facility"}
              </h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Close modal"
                className="text-[0px] text-[#526b86] transition hover:text-[#1677ff] after:text-2xl after:content-['×']"
              >
                Ãƒâ€”
              </button>
            </div>
            {modal === "area" ? (
              <label className="mt-6 block">
                <span className="mb-2 block text-sm font-semibold">
                  Area name
                </span>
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
                <div>
                  <p className="mb-2 text-sm font-semibold">Choose location</p>
                  <p className="mb-3 text-xs text-[#667085]">
                    Click the map to set the facility coordinates.
                  </p>
                  <div className="overflow-hidden rounded-2xl border border-[#d8dde6]">
                    <MapContainer
                      center={[
                        Number(facility.latitude) || 37.9838,
                        Number(facility.longitude) || 23.7275,
                      ]}
                      zoom={13}
                      scrollWheelZoom
                      className="h-44 w-full sm:h-52"
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <LocationPicker
                        position={
                          facility.latitude && facility.longitude
                            ? facility
                            : null
                        }
                        onPick={(position) =>
                          setFacility({ ...facility, ...position })
                        }
                      />
                    </MapContainer>
                  </div>
                </div>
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
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  value={facility.latitude}
                  onChange={(e) =>
                    setFacility({ ...facility, latitude: e.target.value })
                  }
                  placeholder="Latitude"
                  required
                />
                <input
                  className={inputClassName}
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  value={facility.longitude}
                  onChange={(e) =>
                    setFacility({ ...facility, longitude: e.target.value })
                  }
                  placeholder="Longitude"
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
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">
                    Hourly price (€)
                  </span>
                  <input
                    className={inputClassName}
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={facility.hourlyRate}
                    onChange={(e) =>
                      setFacility({ ...facility, hourlyRate: e.target.value })
                    }
                    placeholder="e.g. 2.00"
                    required
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">
                    Facility image
                  </span>
                  <input
                    className={inputClassName}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) =>
                      setFacility({
                        ...facility,
                        image: e.target.files?.[0] || null,
                      })
                    }
                  />
                  <span className="mt-1 block text-xs text-[#667085]">
                    JPG, PNG, or WebP, maximum 5 MB.
                  </span>
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">
                      Number of floors
                    </span>
                    <input
                      className={inputClassName}
                      type="number"
                      min="1"
                      value={facility.floor}
                      onChange={(e) =>
                        setFacility({ ...facility, floor: e.target.value })
                      }
                      placeholder="e.g. 2"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">
                      Rows
                    </span>
                    <input
                      className={inputClassName}
                      type="number"
                      min="1"
                      value={facility.rows}
                      onChange={(e) =>
                        setFacility({ ...facility, rows: e.target.value })
                      }
                      placeholder="e.g. 3"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">
                      Columns
                    </span>
                    <input
                      className={inputClassName}
                      type="number"
                      min="1"
                      value={facility.columns}
                      onChange={(e) =>
                        setFacility({ ...facility, columns: e.target.value })
                      }
                      placeholder="e.g. 2"
                      required
                    />
                  </label>
                </div>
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
