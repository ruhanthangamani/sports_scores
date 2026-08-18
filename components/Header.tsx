"use client";

import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-[#414042] text-white shadow-md border-b-4 border-[#A4123F]">
      {/* Top Bar */}
      <div className="bg-[#A4123F] text-white text-xs py-1.5 px-4 font-bold flex justify-between items-center uppercase tracking-wider">
        <span>INTER-HOUSE CHAMPIONSHIP — MORNING UPDATE (18TH AUGUST 2026)</span>
        <span className="text-amber-300">OFFICIAL RESULTS</span>
      </div>

      {/* Main Header Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 bg-[#A4123F] rounded-lg flex items-center justify-center text-white font-bold text-xl shadow">
            🏆
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white group-hover:text-amber-300 transition">
              Sports Scores
            </h1>
            <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest">
              INTER-HOUSE SPORTS CHAMPIONSHIP 2026
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}
