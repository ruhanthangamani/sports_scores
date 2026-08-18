"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Trophy, Shield, CheckCircle, Info } from "lucide-react";

export default function SportsRulesPage() {
  const [sports, setSports] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/public/sports")
      .then((r) => r.json())
      .then((d) => setSports(d.sports || []));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-brand-secondary text-white p-6 rounded-2xl shadow-md border-l-8 border-brand-primary">
        <div className="inline-flex items-center space-x-1.5 bg-amber-500/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-full uppercase mb-2">
          <BookOpen className="w-3.5 h-3.5" />
          <span>OFFICIAL CHAMPIONSHIP REGULATION BOOK</span>
        </div>
        <h1 className="text-3xl font-extrabold uppercase">SPORTS RULES & SQUAD LIMITS</h1>
        <p className="text-xs text-gray-300">
          Participation limits, squad sizes, starting lineups, substitutes, and rules for all 23 sports.
        </p>
      </div>

      <div className="space-y-6">
        {sports.map((sport) => (
          <div key={sport.id} className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-3 gap-2">
              <div>
                <span className="text-xs font-bold text-brand-primary uppercase tracking-wider">{sport.category || "Games"}</span>
                <h2 className="text-2xl font-extrabold text-gray-900">{sport.name}</h2>
              </div>
              <span className={`text-xs font-extrabold px-3 py-1 rounded-full uppercase ${sport.isTeamSport ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"}`}>
                {sport.isTeamSport ? "TEAM GAME" : "INDIVIDUAL ATHLETICS"}
              </span>
            </div>

            {/* Squad Limits Meter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs font-bold">
              <div className="bg-white p-3 rounded border border-gray-200">
                <span className="text-gray-500 uppercase text-[10px] block">MAXIMUM SQUAD SIZE</span>
                <span className="text-2xl font-extrabold text-brand-primary font-mono">{sport.maxSquadLimit || 12}</span> Players
              </div>
              <div className="bg-white p-3 rounded border border-gray-200">
                <span className="text-gray-500 uppercase text-[10px] block">STARTING PLAYERS</span>
                <span className="text-2xl font-extrabold text-blue-600 font-mono">{sport.startingPlayers || 5}</span> Players
              </div>
              <div className="bg-white p-3 rounded border border-gray-200">
                <span className="text-gray-500 uppercase text-[10px] block">SUBSTITUTES PERMITTED</span>
                <span className="text-2xl font-extrabold text-amber-600 font-mono">{sport.substituteLimit || 7}</span> Subs
              </div>
            </div>

            {/* Rules Text */}
            <div className="space-y-2 text-xs font-medium text-gray-700">
              <h3 className="font-bold text-gray-900 text-sm uppercase">RULES & REGULATIONS</h3>
              <p className="bg-gray-50 p-3 rounded-lg border border-gray-100 leading-relaxed">
                {sport.rules || `Official championship rules for ${sport.name}. Minimum squad requirement is ${sport.minSquadLimit || 1}. Max squad size: ${sport.maxSquadLimit || 12}. All house entries must comply with team captain registration deadlines.`}
              </p>
            </div>

            {/* Event List */}
            <div className="pt-2 border-t border-gray-100">
              <div className="text-xs font-bold text-gray-500 uppercase mb-2">Events under this Sport:</div>
              <div className="flex flex-wrap gap-2">
                {sport.events?.map((evt: any) => (
                  <span key={evt.id} className="bg-gray-100 text-gray-800 text-xs font-bold px-3 py-1 rounded-md border border-gray-200">
                    {evt.name} ({evt.gender})
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
