"use client";

import { useEffect, useState } from "react";
import { History, Award, Calendar } from "lucide-react";

export default function ArchivePage() {
  const [tournaments, setTournaments] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/public/archive")
      .then((r) => r.json())
      .then((d) => setTournaments(d.tournaments || []));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-brand-secondary text-white p-6 rounded-2xl shadow-md border-l-8 border-brand-primary">
        <h1 className="text-3xl font-extrabold uppercase">PAST TOURNAMENTS ARCHIVE</h1>
        <p className="text-xs text-gray-300">
          Historical sports records, champions, and final standings from previous academic years.
        </p>
      </div>

      <div className="space-y-6">
        {tournaments.length > 0 ? (
          tournaments.map((t) => (
            <div key={t.id} className="bg-white rounded-2xl p-6 border border-gray-200 shadow-md space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-3">
                <div>
                  <span className="text-xs font-bold text-brand-primary uppercase">{t.academicYear}</span>
                  <h2 className="text-2xl font-extrabold text-gray-900">{t.name}</h2>
                </div>
                <span className="bg-gray-100 text-gray-700 font-bold text-xs px-3 py-1 rounded">
                  STATUS: {t.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {t.houses?.map((h: any) => (
                  <div key={h.id} className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-xs font-semibold">
                    <div className="text-gray-500 text-[10px] font-bold">RANK #{h.rank}</div>
                    <div className="font-bold text-sm text-gray-900" style={{ color: h.color }}>{h.name}</div>
                    <div className="text-brand-primary font-mono font-extrabold text-lg">{h.points} PTS</div>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white p-8 rounded-xl text-center text-gray-500 font-bold border border-gray-200">
            No archived past tournaments available yet.
          </div>
        )}
      </div>
    </div>
  );
}
