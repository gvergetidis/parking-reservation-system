import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './tailwind.css';
import { saveToken, signIn, signUp } from './api';

const inputClassName =
  'h-12 w-full rounded-xl border border-[#d8dde6] bg-white px-4 text-[15px] outline-none transition placeholder:text-[#98a2b3] focus:border-[#f27d4b] focus:ring-4 focus:ring-[#f27d4b]/10';
const buttonClassName =
  'h-12 w-full rounded-xl bg-[#f27d4b] font-bold text-white shadow-lg shadow-[#f27d4b]/20 transition hover:bg-[#e46738]';

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#172033] text-lg text-white">P</span>
      <span className="font-display text-xl font-bold tracking-tight text-[#172033]">parkly</span>
    </div>
  );
}

function Field({ label, type = 'text', placeholder, name, required = true }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#344054]">{label}</span>
      <input className={inputClassName} type={type} name={name} placeholder={placeholder} required={required} />
    </label>
  );
}

function AuthLayout({ eyebrow, title, subtitle, children }) {
  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[43%_57%]">
      <section className="relative hidden overflow-hidden bg-[#172033] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-36 -top-36 h-[500px] w-[500px] rounded-full border-[55px] border-[#f27d4b]/20" />
        <div className="absolute -bottom-48 -left-44 h-[570px] w-[570px] rounded-full border-[70px] border-[#f27d4b]/10" />
        <Logo />

        <div className="relative max-w-md pb-8">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-[#f8a078]">Parking, simplified</p>
          <h2 className="font-display text-5xl font-bold leading-[1.08] tracking-tight xl:text-6xl">Your spot is waiting.</h2>
          <p className="mt-6 max-w-sm text-lg leading-8 text-[#b9c1ce]">Book a convenient parking space in seconds and spend less time looking for one.</p>
          <div className="mt-10 flex items-center gap-3 text-sm text-[#d8dde6]">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10">✓</span>
            Easy reservations, wherever you go
          </div>
        </div>

        <p className="relative text-sm text-[#98a2b3]">© 2026 Parkly. Parking made simple.</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-[470px]">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">{eyebrow}</p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#172033] sm:text-4xl">{title}</h1>
            <p className="mt-3 text-[15px] text-[#667085]">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}

function Login({ onRegister, onLogin }) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const credentials = Object.fromEntries(formData.entries());

    try {
      const token = await signIn(credentials);
      saveToken(token);
      onLogin();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout eyebrow="WELCOME BACK" title="Sign in to your account" subtitle="Reserve your spot before you arrive.">
      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <Field label="Username or email" name="username" placeholder="you@example.com" />
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-[#344054]">Password</span>
          <div className="relative">
            <input className={`${inputClassName} pr-20`} type={showPassword ? 'text' : 'password'} name="password" placeholder="Enter your password" required />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#667085] hover:text-[#172033]">
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </label>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-[#667085]"><input type="checkbox" className="h-4 w-4 accent-[#f27d4b]" />Remember me</label>
          <button type="button" className="font-bold text-[#e46738] hover:text-[#c85227]">Forgot password?</button>
        </div>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button className={buttonClassName} type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
      <p className="mt-8 text-center text-sm text-[#667085]">
        New to Parkly?{' '}
        <button onClick={onRegister} className="font-bold text-[#e46738] hover:underline">Create an account</button>
      </p>
    </AuthLayout>
  );
}

function Register({ onLogin }) {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const user = Object.fromEntries(formData.entries());
    delete user.terms;

    try {
      const response = await signUp(user);

      if (!response) {
        throw new Error('That username is already in use.');
      }

      setSuccess('Account created successfully. You can now sign in.');
      event.currentTarget.reset();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout eyebrow="GET STARTED" title="Create your account" subtitle="Find a better place to park, every time.">
      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" name="fname" placeholder="Alex" />
          <Field label="Last name" name="lname" placeholder="Morgan" />
        </div>
        <Field label="Email address" type="email" name="email" placeholder="you@example.com" />
        <Field label="Username" name="username" placeholder="alexmorgan" />
        <Field label="Password" type="password" name="password" placeholder="At least 8 characters" />
        <label className="flex items-start gap-2 pt-1 text-xs leading-5 text-[#667085]">
          <input required name="terms" type="checkbox" className="mt-1 h-4 w-4 accent-[#f27d4b]" />
          I agree to the Terms of Service and Privacy Policy.
        </label>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {success && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">{success}</p>}
        <button className={buttonClassName} type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="mt-7 text-center text-sm text-[#667085]">
        Already have an account?{' '}
        <button onClick={onLogin} className="font-bold text-[#e46738] hover:underline">Sign in</button>
      </p>
    </AuthLayout>
  );
}

const recentReservations = [
  { facility: 'Central Square Parking', area: 'Downtown', date: '18 Nov 2026', time: '09:00 – 12:00', status: 'Completed', spot: 'A-24' },
  { facility: 'Riverside Garage', area: 'Riverside', date: '11 Nov 2026', time: '18:30 – 21:00', status: 'Completed', spot: 'B-08' },
  { facility: 'Market Street Lot', area: 'Market District', date: '03 Nov 2026', time: '10:00 – 14:00', status: 'Cancelled', spot: 'C-12' },
];

function Dashboard({ onLogout, onSearchParking }) {
  const [search, setSearch] = useState({ area: '', date: '', startTime: '', endTime: '' });
  const [areaSelected, setAreaSelected] = useState(false);
  const [searchMessage, setSearchMessage] = useState('');

  function handleSearch(event) {
    event.preventDefault();
    if (!search.area) {
      setSearchMessage('Select an area to search for parking.');
      return;
    }
    onSearchParking(search.area);
  }

  return <main className="min-h-screen bg-[#f6f7f9]">
    <header className="border-b border-[#e7e9ee] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10"><Logo /><nav className="hidden items-center gap-8 text-sm font-semibold text-[#667085] md:flex"><span className="text-[#172033]">Dashboard</span><button>My reservations</button><button>My vehicles</button></nav><button onClick={onLogout} className="rounded-xl border border-[#d8dde6] px-4 py-2 text-sm font-bold text-[#344054]">Log out</button></div></header>
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10 lg:py-14">
      <div className="mb-10"><p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">YOUR PARKING HOME</p><h1 className="font-display text-4xl font-bold tracking-tight text-[#172033] sm:text-5xl">Where are you going?</h1><p className="mt-3 text-base text-[#667085]">Find a convenient parking spot before you arrive.</p></div>
      <section className="relative overflow-hidden rounded-3xl bg-[#172033] p-6 text-white shadow-xl shadow-[#172033]/10 sm:p-8"><div className="relative z-10"><p className="text-sm font-bold uppercase tracking-[0.18em] text-[#f8a078]">Find parking</p><h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Reserve your spot in seconds.</h2><p className="mt-3 text-[#b9c1ce]">Search by area and choose the time that works for you.</p></div>
        <form onSubmit={handleSearch} className="relative z-10 mt-8 grid gap-4 rounded-2xl bg-white p-4 text-[#172033] sm:grid-cols-2 lg:grid-cols-[1.5fr_auto] lg:items-end">
          <label className="block"><span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#667085]">Search an area</span><input name="area" list="parking-areas" value={search.area} onChange={(e) => { setSearch({ ...search, area: e.target.value }); setAreaSelected(false); setSearchMessage(''); }} className={inputClassName} placeholder="Type Athens" /><datalist id="parking-areas"><option value="Athens" /><option value="Thessaloniki" /><option value="Piraeus" /><option value="Marousi" /></datalist></label>
          <button disabled={!['Athens', 'Thessaloniki', 'Piraeus', 'Marousi'].includes(search.area)} className="h-12 rounded-xl bg-[#f27d4b] px-6 font-bold text-white shadow-lg shadow-[#f27d4b]/20 hover:bg-[#e46738] disabled:cursor-not-allowed disabled:opacity-50" type="submit">Search parking</button>
        </form>{searchMessage && <p className="relative z-10 mt-4 text-sm font-semibold text-[#f8a078]">{searchMessage}</p>}<div className="absolute -right-20 -top-40 h-[430px] w-[430px] rounded-full border-[48px] border-[#f27d4b]/15" />
      </section>
      {areaSelected && <section className="mt-8 rounded-2xl border border-[#e7e9ee] bg-white p-6 shadow-sm"><div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e46738]">WHEN ARE YOU PARKING?</p><h2 className="mt-2 font-display text-2xl font-bold text-[#172033]">Choose your parking time in {search.area}</h2></div><div className="grid gap-4 sm:grid-cols-3"><label className="block"><span className="mb-2 block text-sm font-semibold text-[#344054]">Date</span><input name="date" value={search.date} onChange={(e) => setSearch({ ...search, date: e.target.value })} className={inputClassName} type="date" /></label><label className="block"><span className="mb-2 block text-sm font-semibold text-[#344054]">Arrival time</span><input name="startTime" value={search.startTime} onChange={(e) => setSearch({ ...search, startTime: e.target.value })} className={inputClassName} type="time" /></label><label className="block"><span className="mb-2 block text-sm font-semibold text-[#344054]">Departure time</span><input name="endTime" value={search.endTime} onChange={(e) => setSearch({ ...search, endTime: e.target.value })} className={inputClassName} type="time" /></label></div><button onClick={() => setSearchMessage(`Showing parking spaces near ${search.area}.`)} className="mt-5 h-12 rounded-xl bg-[#172033] px-6 font-bold text-white hover:bg-[#25314a]">Search available parking</button></section>}
      <section className="mt-12"><div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e46738]">ACTIVITY</p><h2 className="mt-2 font-display text-2xl font-bold text-[#172033]">Recent reservations</h2></div><button className="text-sm font-bold text-[#e46738]">View all</button></div><div className="grid gap-4 lg:grid-cols-3">{recentReservations.map((reservation) => <article key={reservation.facility} className="rounded-2xl border border-[#e7e9ee] bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-lg font-bold text-[#172033]">{reservation.facility}</h3><p className="mt-1 text-sm text-[#667085]">{reservation.area} · Spot {reservation.spot}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${reservation.status === 'Cancelled' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{reservation.status}</span></div><div className="mt-6 flex items-center justify-between border-t border-[#eef0f3] pt-4 text-sm"><span className="font-semibold text-[#344054]">{reservation.date}</span><span className="text-[#667085]">{reservation.time}</span></div></article>)}</div></section>
    </div>
  </main>;
}

const mockParking = [
  { name: 'Acropolis Central Parking', address: '12 Dionysiou Areopagitou', price: '€2.50 / hour', spaces: 12, x: '30%', y: '63%' },
  { name: 'Syntagma Garage', address: '8 Filellinon Street', price: '€3.00 / hour', spaces: 4, x: '56%', y: '35%' },
  { name: 'Monastiraki Park', address: '21 Ermou Street', price: '€2.20 / hour', spaces: 0, x: '71%', y: '62%' },
  { name: 'Kolonaki Parking', address: '4 Skoufa Street', price: '€3.40 / hour', spaces: 8, x: '43%', y: '20%' },
];

function ParkingResults({ area, onBack }) {
  const [filters, setFilters] = useState({ area, from: '09:00', to: '12:00' });
  const areas = ['Athens', 'Thessaloniki', 'Piraeus', 'Marousi'];
  return <main className="min-h-screen bg-[#f6f7f9]">
    <header className="border-b border-[#e7e9ee] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10"><Logo /><button onClick={onBack} className="text-sm font-bold text-[#e46738]">← Back to dashboard</button></div></header>
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e46738]">PARKING SEARCH</p><h1 className="mt-3 font-display text-4xl font-bold tracking-tight">Parking in {filters.area}</h1>
      <form className="mt-7 grid gap-4 rounded-2xl border border-[#e7e9ee] bg-white p-5 shadow-sm md:grid-cols-[1.5fr_1fr_1fr_auto]"><label><span className="mb-2 block text-xs font-bold uppercase text-[#667085]">Area</span><select value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })} className={inputClassName}>{areas.map((item) => <option key={item}>{item}</option>)}</select></label><label><span className="mb-2 block text-xs font-bold uppercase text-[#667085]">From</span><input type="time" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className={inputClassName} /></label><label><span className="mb-2 block text-xs font-bold uppercase text-[#667085]">To</span><input type="time" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className={inputClassName} /></label><button type="button" className="mt-6 h-12 rounded-xl bg-[#172033] px-6 font-bold text-white">Update search</button></form>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]"><section className="relative min-h-[520px] overflow-hidden rounded-3xl border border-[#d8dde6] bg-[#dce7e2]"><div className="absolute inset-0 opacity-60" style={{ backgroundImage: 'linear-gradient(30deg, transparent 48%, #fff 49%, #fff 51%, transparent 52%), linear-gradient(-18deg, transparent 47%, #fff 48%, #fff 50%, transparent 51%)', backgroundSize: '180px 130px, 220px 160px' }} />{mockParking.map((parking, index) => <span key={parking.name} style={{ left: parking.x, top: parking.y }} className={`absolute grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-white text-sm font-bold text-white shadow-lg ${parking.spaces ? 'bg-[#f27d4b]' : 'bg-[#667085]'}`}>{index + 1}</span>)}<div className="absolute bottom-5 left-5 rounded-xl bg-white/95 p-3 text-xs font-semibold shadow"><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#f27d4b]" />Available <i className="ml-3 mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#667085]" />Full</div></section>
        <section><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-2xl font-bold">Parking locations</h2><span className="text-sm text-[#667085]">{filters.from}–{filters.to}</span></div><div className="space-y-4">{mockParking.map((parking, index) => <article key={parking.name} className="rounded-2xl border border-[#e7e9ee] bg-white p-5 shadow-sm"><div className="flex gap-4"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${parking.spaces ? 'bg-[#f27d4b]' : 'bg-[#667085]'}`}>{index + 1}</span><div className="min-w-0 flex-1"><div className="flex justify-between gap-2"><div><h3 className="font-display font-bold text-[#172033]">{parking.name}</h3><p className="mt-1 text-sm text-[#667085]">{parking.address}</p></div><strong className="whitespace-nowrap text-sm">{parking.price}</strong></div><div className="mt-4 flex items-center justify-between"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${parking.spaces ? 'bg-green-50 text-green-700' : 'bg-[#eef0f3] text-[#667085]'}`}>{parking.spaces ? `${parking.spaces} spaces available` : 'FULL'}</span><button disabled={!parking.spaces} className="text-sm font-bold text-[#e46738] disabled:text-[#98a2b3]">{parking.spaces ? 'View spaces' : 'Unavailable'}</button></div></div></div></article>)}</div></section></div>
    </div>
  </main>;
}

function App() {
  const [screen, setScreen] = useState('login');
  const [selectedArea, setSelectedArea] = useState('Athens');
  if (screen === 'results') return <ParkingResults area={selectedArea} onBack={() => setScreen('dashboard')} />;
  return screen === 'dashboard' ? <Dashboard onLogout={() => setScreen('login')} onSearchParking={(area) => { setSelectedArea(area); setScreen('results'); }} /> : screen === 'login' ? <Login onRegister={() => setScreen('register')} onLogin={() => setScreen('dashboard')} /> : <Register onLogin={() => setScreen('login')} />;
}

createRoot(document.getElementById('root')).render(<App />);
