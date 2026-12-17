import React, { useState } from "react";
import { signUp } from "../api";
import { AuthLayout, Field, buttonClassName } from "../components/shared";
export function Register({ onLogin }) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);
    const user = Object.fromEntries(
      new FormData(event.currentTarget).entries(),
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
    <AuthLayout eyebrow="GET STARTED" title="Create your account">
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
          minLength={8}
          pattern="(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}"
          title="Use at least 8 characters with an uppercase letter, a lowercase letter, a number, and a special character."
        />
        <p className="-mt-2 text-xs text-[#667085]">
          Use 8+ characters with an uppercase letter, lowercase letter, number, and special character.
        </p>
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
