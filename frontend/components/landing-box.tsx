import { IconType } from "react-icons";

export default function LandingBox({ icon: Icon, title, body }: { icon: IconType, title: string, body: string }) {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-200 text-center">
      <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center mb-3 mx-auto">
        <Icon className="text-indigo-500" />
      </div>
      <h3 className="font-semibold text-gray-900 text-sm mb-1">
        {title}
      </h3>
      <p className="text-gray-500 text-xs leading-relaxed">
        {body}
      </p>
    </div>
  )
}