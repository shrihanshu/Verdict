"use client";
import { UserButton, SignedIn, SignedOut, useUser } from '@clerk/nextjs';
import { usePathname } from "next/navigation";

export default function Navbar() {
  const { user } = useUser();
  const pathname = usePathname();
  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/doctors", label: "Doctors" },
    { href: "/appointments", label: "Appointments" },
  ];
  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50 transition-shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <a href="/" className="text-2xl font-bold text-indigo-600">MediMeet</a>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {navLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
                  pathname === link.href
                    ? "bg-indigo-100 text-indigo-700"
                    : "text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
                }`}
              >
                {link.label}
              </a>
            ))}
            <SignedOut>
              <a href="/login" className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-transform duration-150 hover:scale-105">Login</a>
            </SignedOut>
            <SignedIn>
              {user && (
                <span className="ml-2 text-sm text-gray-700">Hello, {user.firstName}!</span>
              )}
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
          </div>
        </div>
      </div>
    </nav>
  );
} 