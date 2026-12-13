import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

const InputBox = ({
  icon,
  placeholder,
  type = "text",
  onChange,
  pwIc=true
//   pwIc it mean need show icon Eye or not need type boolean
  ,
  value,
  required = false,
  label,
  error,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);

  const inputType =
    type === "password" ? (showPassword ? "text" : "password") : type;
  const hasValue = value && value.length > 0;

  return (
    <div className="w-full">
      {/* Floating label */}
      {label && (
        <label
          className={`block text-xs font-semibold mb-1.5 transition-colors ${
            focused
              ? "text-indigo-500"
              : error
                ? "text-red-500"
                : "text-gray-500 dark:text-gray-400"
          }`}
        >
          {label}
          {required && <span className="text-red-400 ml-0.5">*</span>}
        </label>
      )}

      <div
        className={`
          group relative flex items-center gap-2.5
         bg-transparent
          border rounded-xl px-3.5 py-2.5
          transition-all duration-200
          ${
            focused
              ? "border-indigo-500 ring-2 ring-indigo-500/20 shadow-sm"
              : error
                ? "border-red-400 ring-2 ring-red-400/20"
                : " dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
          }
        `}
      >
        {/* Icon */}
        {icon && (
          <span
            className={`shrink-0 transition-colors duration-200 ${
              focused
                ? "text-indigo-500"
                : error
                  ? "text-red-400"
                  : "text-gray-400 dark:text-gray-500"
            }`}
          >
            {icon}
          </span>
        )}

        {/* Input */}
        <input
          type={inputType}
          value={value}
          placeholder={placeholder}
          required={required}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="
            flex-1 min-w-0
            bg-transparent outline-none
            text-sm
            autofill:bg-transparent
          "
        />

        {/* Password toggle */}
        {type === "password" && pwIc && (
          <button type="button" onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
          </button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
          <span className="inline-block w-1 h-1 rounded-full bg-red-500 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
};

export default InputBox;
