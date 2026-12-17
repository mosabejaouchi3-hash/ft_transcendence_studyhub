import Link from "next/link";

export default function LandingButton({
  href = "#",
  h = "h-8",
  px = "px-3",
  colorStyle = "bg-indigo-500 hover:bg-indigo-600 text-white",
  children
}: {
  href?: string,
  h?: string,
  px?: string,
  colorStyle?: string,
  children?: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={`
        inline-flex items-center justify-center whitespace-nowrap
        text-sm font-medium rounded-md ${h} ${px} ${colorStyle}
     `}>
      {children}
    </Link>
  )
}
