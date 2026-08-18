"use client";

import { useEffect, useState } from "react";
import { Shield, Award, Users, Trophy } from "lucide-react";

export default function HousesPage() {
  const [houses, setHouses] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/public/houses")
      .then((r) => r.json())
      .then((d) => setHouses(d.houses || []));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-brand-secondary text-white p-6 rounded-2xl shadow-md border-l-8 border-brand-primary">
        <h1 className="text-3xl font-extrabold uppercase">PARTICIPATING HOUSES & PORTALS</h1>
        <p className="text-xs text-gray-300">
          Individual house statistics, total accumulated points, medal tallies, and rosters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {houses.map((house) => (
          <div
            key={house.id}
            className="bg-white rounded-2xl shadow-md border-2 p-6 space-y-4 relative overflow-hidden"
            style={{ borderColor: house.color }}
          >
            <div
              className="absolute top-0 right-0 w-32 h-32 opacity-10 rounded-full translate-x-8 -translate-y-8 pointer-events-none"
              style={{ backgroundColor: house.color }}
            ></div>

            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                  RANK #{house.rank}
                </span>
                <h2 className="text-2xl font-extrabold text-gray-900">{house.name}</h2>
              </div>
              <div className="text-right">
                <div className="text-3xl font-extrabold font-mono text-brand-primary">
                  {house.points} <span className="text-xs font-sans text-gray-500">PTS</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold bg-gray-50 p-3 rounded-xl border border-gray-100">
              <div className="bg-amber-100 p-2 rounded text-amber-900">
                🥇 {house.goldCount} Gold
              </div>
              <div className="bg-gray-200 p-2 rounded text-gray-800">
                🥈 {house.silverCount} Silver
              </div>
              <div className="bg-amber-200/60 p-2 rounded text-amber-950">
                🥉 {house.bronzeCount} Bronze
              </div>
            </div>

            <div className="flex justify-between items-center text-xs text-gray-600 font-semibold pt-2">
              <span>Captain: {house.captains?.[0]?.name || "Assigned House Captain"}</span>
              <span>Athletes: {house._count?.players || 0} Registered</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
