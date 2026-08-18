"use client";

import { useEffect, useState } from "react";
import { Trophy, Users, User, Shield } from "lucide-react";

export default function SportsPage() {
  const [sports, setSports] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/public/sports")
      .then((r) => r.json())
      .then((d) => setSports(d.sports || []));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-brand-secondary text-white p-6 rounded-2xl shadow-md border-l-8 border-brand-primary">
        <h1 className="text-3xl font-extrabold uppercase">CHAMPIONSHIP SPORTS & EVENTS</h1>
        <p className="text-xs text-gray-300">
          Official directory of all 23 competitive sports and events.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sports.map((sport) => (
          <div key={sport.id} className="bg-white rounded-xl shadow-md border border-gray-200 p-5 space-y-4 hover:shadow-lg transition">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">{sport.name}</h2>
              <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded uppercase ${sport.isTeamSport ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"}`}>
                {sport.isTeamSport ? "TEAM GAME" : "INDIVIDUAL ATHLETICS"}
              </span>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-gray-500 uppercase">Events & Categories:</div>
              {sport.events?.map((e: any) => (
                <div key={e.id} className="bg-gray-50 p-2.5 rounded-lg border border-gray-100 flex justify-between items-center text-xs font-semibold">
                  <span className="text-gray-800 font-bold">{e.name}</span>
                  <span className="bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded text-[10px]">
                    {e.gender}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
