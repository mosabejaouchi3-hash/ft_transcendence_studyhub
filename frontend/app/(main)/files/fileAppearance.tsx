
import { FaRegFilePdf } from "react-icons/fa";
import { LuFileText, LuImage, LuVideo, LuCodeXml } from "react-icons/lu"

export function getFileAppearance(extension: string) {
  if (extension === '.pdf')
    return {
      icon: <FaRegFilePdf size={20} color="#f63b3b"/>,
      background: "bg-[#fff1f1]"
  }
  if (extension === '.png' || extension === '.jpg' || extension === '.jpeg' || extension === '.webp')
    return {
      icon: <LuImage size={20} color="#8b5cf6"/>,
      background: "bg-[#f5f3ff]"
  }
  if (extension === '.mp4' || extension === '.webm')
    return {
      icon: <LuVideo size={20} color="#2563eb"/>,
      background: "bg-[#eff6ff]"
  }
  if (extension === '.cpp' || extension === '.hpp' || extension === '.ts' || extension === '.js'
      || extension === '.py')
    return {
      icon: <LuCodeXml size={20} color="#10b981"/>,
      background: "bg-[#ecfdf5]"
  }
  return {
      icon: <LuFileText size={20} color="#10b981"/>,
      background: "bg-[#eff6ff]"
  }
}