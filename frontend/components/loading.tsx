import { AiOutlineLoading3Quarters } from "react-icons/ai";

export function Loading({ justIcon }: { justIcon: boolean }) {
	return (
		<>
			<AiOutlineLoading3Quarters className="animate-spin" />
			{!justIcon ? 'loading' : ''}
		</>
	)
}