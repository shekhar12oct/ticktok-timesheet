"use client";

import { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";

interface AppHeaderProps {
  onLogoClick: () => void;
}

export default function AppHeader({ onLogoClick }: AppHeaderProps) {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-6">
          <button
            onClick={onLogoClick}
            className="text-xl font-bold text-gray-900 tracking-tight hover:opacity-80"
          >
            ticktock
          </button>
          <span className="text-base text-gray-700">Timesheets</span>
        </div>
        <div className="relative flex items-center gap-2" ref={dropdownRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-1 text-sm text-gray-700 hover:text-gray-900"
          >
            {session?.user?.name ?? session?.user?.email}
            <span className={`text-gray-500 text-xs ml-1 transition-transform ${open ? "rotate-180" : ""}`}>▼</span>
          </button>
          {open && (
            <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-36 py-1">
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-gray-50"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}