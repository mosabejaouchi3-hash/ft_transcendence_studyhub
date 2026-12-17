

export function NotificationBubble({ count }: { count: number }) {
	if (count <= 0)
		return null;

	return (
		<span className="
			ml-auto shrink-0
			inline-flex items-center justify-center
			min-w-5 h-5 px-1.5
			rounded-full bg-indigo-600 text-white
			text-[11px] font-semibold
		">
			{count > 99 ? "99+" : count}
		</span>
	);
}