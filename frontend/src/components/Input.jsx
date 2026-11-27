const Input = ({
  id,
  label,
  type = "text",
  hint,
  error,
  trailing,
  className = "",
  ...inputProps
}) => {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-[#e9e3d8]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={type}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`h-12 w-full rounded-xl border border-white/10 bg-[#0b0f0d]/70 px-4 text-sm text-[#f3eee5] outline-none transition placeholder:text-white/30 focus:border-[#b8a17a]/70 focus:ring-4 focus:ring-[#b8a17a]/10 aria-[invalid=true]:border-rose-400/70 ${trailing ? "pr-16" : ""} ${className}`}
          {...inputProps}
        />
        {trailing && <div className="absolute inset-y-0 right-3 flex items-center">{trailing}</div>}
      </div>
      {hint && !error && (
        <p id={hintId} className="text-xs leading-5 text-white/45">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs leading-5 text-rose-300">
          {error}
        </p>
      )}
    </div>
  )
}

export default Input
