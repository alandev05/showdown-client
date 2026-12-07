"use client";

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  onChange?: (value: string) => void;
  type?: "text" | "email" | "tel" | "number" | "password";
  error?: string;
  hint?: string;
  required?: boolean;
  readOnly?: boolean;
  autoComplete?: string;
  min?: number;
  max?: number;
  step?: number | "any";
}


function TextField(props: TextFieldProps) {
  const errorId = `${props.id}-error`;
  const hintId = `${props.id}-hint`;
  const borderClass = props.error ? "border-red-700" : "border-gray-900";
  const backgroundClass = props.readOnly ? "bg-gray-100 text-gray-700" : "bg-white";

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
    if (props.onChange) {
      props.onChange(e.target.value);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={props.id} className="font-semibold">
        {props.label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={props.id}
        type={props.type ?? "text"}
        value={props.value}
        onChange={handleChange}
        placeholder={props.placeholder}
        required={props.required}
        readOnly={props.readOnly}
        autoComplete={props.autoComplete}
        min={props.min}
        max={props.max}
        step={props.step}
        aria-invalid={props.error ? true : undefined}
        aria-describedby={describedBy()}
        className={`rounded-lg border p-3 ${borderClass} ${backgroundClass}`}
      />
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

export default TextField;
