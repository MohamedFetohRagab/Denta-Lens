"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";
import Logo from "../logo/Logo";

const navLinks: { name: string; href: string }[] = [
  { name: "Home", href: "/home" },
  {
    name: "Caries Detection",
    href: "/ai-detection",
  },
  { name: "Teeth Model", href: "/3d-model" },
  { name: "Login", href: "/login" },
];

const Navbar = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <header className="flex justify-center fixed top-5 left-[50%] translate-x-[-50%] w-full px-4">
      <nav className="md:w-125 rounded-4xl p-3 flex flex-col md:flex-row md:justify-evenly bg-ink-black sm:w-full w-full">
        <div className="flex items-center justify-between px-2">
          <Link
            href="home"
            className="flex items-center text-cream font-bold text-[18px] cursor-pointer"
          >
            <Logo />
            <h1>entaLens</h1>
          </Link>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-cream text-[20px] cursor-pointer"
            aria-label="Toggle menu"
          >
            {isOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
        <div
          className={`${
            isOpen ? "flex" : "hidden"
          } flex-col items-center gap-3 pt-3 md:pt-0 md:flex md:flex-row md:gap-2 md:justify-center md:flex-1`}
        >
          {navLinks.map((link) => {
            const isActive =
              link.href === "/home"
                ? pathname === "/home"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`underline-offset-5 ${isActive ? "text-green font-bold " : "text-cream"} hover:underline`}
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
