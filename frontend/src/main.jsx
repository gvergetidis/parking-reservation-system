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

function Login({ onRegister }) {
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
      // The dashboard will be added next. For now, the token is saved for it.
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

function App() {
  const [screen, setScreen] = useState('login');

  return screen === 'login'
    ? <Login onRegister={() => setScreen('register')} />
    : <Register onLogin={() => setScreen('login')} />;
}

createRoot(document.getElementById('root')).render(<App />);
