import { LucideIcon } from "lucide-react";

type Props = {
    icon: LucideIcon;
    title: string;
    description: string;
};

export function ChatEmptyState({
    icon: Icon,
    title,
    description
}: Props) {
    return (
        <div className="flex flex-col items-center justify-center
            flex-1 w-full h-full min-h-0 gap-3 p-6 text-center ">

            <div className="flex items-center justify-center
                size-20 rounded-2xl bg-indigo-50 text-indigo-500">

                <Icon size={36} strokeWidth={1.5} />
            </div>

            <h2 className="text-lg font-semibold text-gray-800">
                {title}
            </h2>

            <p className="text-sm text-gray-400 max-w-xs wrap-break-word">
                {description}
            </p>

        </div>
    );
}

