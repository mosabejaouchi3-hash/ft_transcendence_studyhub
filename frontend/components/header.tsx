import { RxHamburgerMenu } from "react-icons/rx";
import { Picture } from "./Picture";
import { GetAvatarPath } from "@/lib/getAvatarPath";
import Link from "next/link";

export default function Header({ avatar, onClick }: { avatar: string, onClick: React.Dispatch<React.SetStateAction<boolean>> }) {
  return (
    <header className="lg:hidden flex justify-between items-center px-4 h-14 bg-white border-b border-gray-200">
      <button type="button" className="cursor-pointer" onClick={() => onClick((prev) => !prev)}>
        <RxHamburgerMenu className="size-5 text-gray-500 hover:text-gray-900" />
      </button>
      <Link href="/profile">
        <Picture size={"size-8"} path={GetAvatarPath(avatar)} shadow={false} />
      </Link>
    </header>
  );
}
