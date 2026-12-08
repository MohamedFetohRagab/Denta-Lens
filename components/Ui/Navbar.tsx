"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "../logo/Logo";

const navLinks: { name: string; href: string }[] = [
  { name: "Home", href: "/home" },
  { name: "Teeth Model", href: "/3d-model" },
  { name: "Login", href: "/login" },
];

const Navbar = () => {
  const pathname = usePathname();
  return (
    <header className="flex justify-center fixed top-5 left-[50%] translate-x-[-50%] w-full">
      <nav className="md:w-125 rounded-4xl p-3 flex justify-evenly bg-ink-black sm:w-full w-full">
        <Link
          href="home"
          className="flex items-center text-cream font-bold text-[18px] cursor-pointer"
        >
          <Logo />
          <h1>entaLens</h1>
        </Link>
        <div className="flex gap-2 justify-center flex-1">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/home"
                ? pathname === "/home"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.name}
                href={link.href}
                className={`underline-offset-5 ${isActive ? "text-green font-bold underline" : "text-cream"} hover:underline`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
