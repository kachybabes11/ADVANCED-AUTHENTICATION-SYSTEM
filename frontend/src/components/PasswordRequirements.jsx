import { getPasswordRequirements } from "../utils/passwordValidation"

const PasswordRequirements = ({ password }) => {
  const requirements = getPasswordRequirements(password)
  const metCount = requirements.filter((requirement) => requirement.met).length
  const isComplete = metCount === requirements.length
  const strengthLabel =
    metCount <= 2 ? "Getting started" : isComplete ? "Strong password" : "Almost there"

  return (
    <div className="mt-4" aria-label="Password requirements">
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="text-white/45">Password strength</span>
        <span className={isComplete ? "font-medium text-emerald-300" : "text-white/55"}>
          {strengthLabel}
        </span>
      </div>
      <div className="mb-4 flex gap-1.5" aria-hidden="true">
        {requirements.map((requirement) => (
          <span
            key={requirement.id}
            className={`h-1 flex-1 rounded-full transition-colors ${
              requirement.met ? "bg-[#9aac8f]" : "bg-white/10"
            }`}
          />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-2">
        {requirements.map((requirement) => (
          <li
            key={requirement.id}
            className={`flex items-center gap-2 text-xs transition-colors ${
              requirement.met ? "text-[#b8c5ae]" : "text-white/45"
            }`}
          >
            <span
              className={`grid size-4 shrink-0 place-items-center rounded-full border text-[9px] ${
                requirement.met
                  ? "border-[#9aac8f]/50 bg-[#9aac8f]/10 text-[#b8c5ae]"
                  : "border-white/15 text-transparent"
              }`}
              aria-hidden="true"
            >
              ✓
            </span>
            {requirement.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default PasswordRequirements
