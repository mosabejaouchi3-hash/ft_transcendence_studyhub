import { MouseEventHandler } from "react";

export default function Button({
  disable = false,
  textColor = "text-white",
  bgColor = "bg-indigo-500 hover:bg-indigo-600",
  className,
  children,
  onClick,
}: {
  disable?: boolean;
  textColor?: string;
  bgColor?: string;
  className?: string;
  children: React.ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2 
        border rounded-md h-9
        text-sm font-medium
        ${bgColor} ${textColor} ${className}
        `}
      type="submit"
      onClick={onClick}
      disabled={disable}
    >
      {children}
    </button>
  );
}
