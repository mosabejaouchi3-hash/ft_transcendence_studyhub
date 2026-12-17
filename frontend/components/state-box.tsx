import { IconType } from "react-icons";

export default function StateBox({ icon: Icon, title, total }: { icon: IconType; title: string; total: string }) {
  return (
    <>
      <div className="flex flex-col items-center bg-white rounded-xl border border-gray-200 p-4">
        <Icon className="text-indigo-500 size-4 mb-1.5" />
        <p className="text-2xl font-bold text-gray-900">{total}</p>
        <p className="text-xs text-gray-500 mt-0.5">{title}</p>
      </div>
    </>
  );
}
