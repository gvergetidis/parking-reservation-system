import React, { useState } from "react";
import { saveToken, signIn } from "../api";
import { AuthLayout, Field, buttonClassName, inputClassName } from "../components/shared";
export function Login({ onRegister, onLogin }) {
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
        <Field label="Username or email" name="username" placeholder="you@example.com" />
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-[#213b59]">Password</span>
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
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#647b95] transition hover:text-[#1677ff]"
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
          className="font-bold text-[#1677ff] hover:underline"
        >
          Create an account
        </button>
      </p>
    </AuthLayout>
  );
}


