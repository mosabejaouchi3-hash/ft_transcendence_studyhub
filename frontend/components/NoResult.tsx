export function NoResult({ title, desc, Icon }: { title: string, desc: string, Icon: React.ElementType }) {
	return (
		<div className="flex flex-col items-center justify-center w-full px-10 h-50 gap-2">
			<Icon size={30} className="text-gray-400 mb-5" />
			<p className="font-medium text-gray-500">{title}</p>
			<p className="text-xs text-gray-500 text-center">{desc}</p>
		</div>
	)
}