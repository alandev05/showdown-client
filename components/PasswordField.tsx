"use client";

import { useState } from "react";

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  error?: string;
  hint?: string;
}


function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const errorId = `${props.id}-error`;
  const hintId = `${props.id}-hint`;
  const borderClass = props.error ? "border-red-700" : "border-gray-900";
  const toggleLabel = visible ? "Hide password" : "Show password";

  // point screen readers at the error or else the hint
  function describedBy() {
    if (props.error) {
      return errorId;
    }

    if (props.hint) {
      return hintId;
    }

    return undefined;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    props.onChange(e.target.value);
  }

  function toggleVisible() {
    setVisible(!visible);
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={props.id} className="font-semibold">
        {props.label}
        <span aria-hidden="true"> *</span>
      </label>
      <div className="relative">
        <input
          id={props.id}
          type={visible ? "text" : "password"}
          value={props.value}
          onChange={handleChange}
          placeholder={props.placeholder}
          autoComplete={props.autoComplete}
          required
          aria-invalid={props.error ? true : undefined}
          aria-describedby={describedBy()}
          className={`w-full rounded-lg border bg-white p-3 pr-12 ${borderClass}`}
        />
        {props.value.length > 0 && (
          <button
            type="button"
            onClick={toggleVisible}
            aria-pressed={visible}
            aria-controls={props.id}
            aria-label={toggleLabel}
            title={toggleLabel}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-gray-600 hover:text-gray-900"
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}
      </div>
      {props.hint && !props.error && (
        <p id={hintId} className="text-sm text-gray-600">
          {props.hint}
        </p>
      )}
      {props.error && (
        <p id={errorId} className="text-sm text-red-700">
          {props.error}
        </p>
      )}
    </div>
  );
}


function EyeIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}


function EyeOffIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.5-7 10-7c2 0 3.7.6 5.1 1.5M22 12s-3.5 7-10 7c-2 0-3.7-.6-5.1-1.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

export default PasswordField;
