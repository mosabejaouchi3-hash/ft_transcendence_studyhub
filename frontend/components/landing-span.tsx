import { FaRegCheckCircle } from "react-icons/fa";

export default function LandingSpan({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 text-sm text-gray-500">
      <FaRegCheckCircle className="text-emerald-500" />
      {children}
    </span>
  )
}