import Link from "next/link";

export function RoomTabs({ tab }: { tab: string }) {
  const tabs = [
    {
      name: "Suggestions",
      value: "suggestions",
    },
    {
      name: "My Rooms",
      value: "my",
    },
    {
      name: "Joined",
      value: "joined",
    },
  ];

  return (
    <div className="flex max-md:justify-between w-full gap-5 max-md:gap-2.5 border-b border-gray-200">
      {tabs.map(({ name, value }) => (
        <Link
          key={value}
          href={`/rooms?tab=${value}`}
          className={`max-md:flex-1 py-3 md:px-3 text-sm text-center border-b-2 max-md:text-xs
            ${
              tab === value
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
        >
          {name}
        </Link>
      ))}
    </div>
  );
}