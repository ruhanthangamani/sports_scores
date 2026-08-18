"use client";

import { Radio, Shield, MapPin, User, Clock, Flame } from "lucide-react";

interface SportScoreboardProps {
  match: any;
  compact?: boolean;
}

export default function SportScoreboard({ match, compact = false }: SportScoreboardProps) {
  if (!match) return null;

  const sportName = match.event?.sport?.name || "SPORTS";
  const eventName = match.event?.name || "";
  const houseA = match.houseA || { name: "House A", color: "#DC2626", shortName: "A" };
  const houseB = match.houseB || { name: "House B", color: "#2563EB", shortName: "B" };
  const extra = match.extraData ? JSON.parse(match.extraData) : {};

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition">
      {/* Top Match Header */}
      <div className="bg-brand-secondary text-white px-4 py-2 flex items-center justify-between text-xs font-semibold">
        <div className="flex items-center space-x-2">
          <span className="bg-brand-primary text-white px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">
            {sportName}
          </span>
          <span className="text-gray-300 font-medium">{eventName}</span>
          <span className="text-gray-400">({match.stage || "LEAGUE"})</span>
        </div>
        <div className="flex items-center space-x-2">
          {match.status === "LIVE" ? (
            <span className="bg-red-600 text-white px-2 py-0.5 rounded text-[10px] font-bold flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white live-dot"></span>
              <span>LIVE NOW</span>
            </span>
          ) : (
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                match.status === "COMPLETED"
                  ? "bg-green-700 text-white"
                  : match.status === "PAUSED"
                  ? "bg-amber-600 text-white"
                  : "bg-gray-700 text-gray-200"
              }`}
            >
              {match.status}
            </span>
          )}
        </div>
      </div>

      {/* Main Score Board Body */}
      <div className="p-4 bg-gradient-to-b from-white to-gray-50">
        <div className="grid grid-cols-12 items-center gap-3">
          {/* House A */}
          <div className="col-span-5 flex flex-col items-center sm:items-end text-center sm:text-right">
            <div className="flex items-center space-x-2">
              <span
                className="w-3.5 h-3.5 rounded-full inline-block shadow-sm"
                style={{ backgroundColor: houseA.color }}
              ></span>
              <span className="font-extrabold text-base sm:text-lg text-gray-900 tracking-tight">
                {houseA.name}
              </span>
            </div>
            <span className="text-xs text-gray-500 font-semibold uppercase">{houseA.shortName}</span>
          </div>

          {/* Center Scores */}
          <div className="col-span-2 flex flex-col items-center justify-center">
            <div className="flex items-center space-x-2 bg-brand-primary text-white px-4 py-1.5 rounded-lg shadow-inner font-mono font-extrabold text-2xl sm:text-3xl">
              <span>{match.scoreA}</span>
              <span className="text-brand-primaryLight opacity-70 text-lg">-</span>
              <span>{match.scoreB}</span>
            </div>
            {match.currentPeriod && (
              <span className="text-[11px] font-bold text-brand-primary mt-1 bg-brand-primaryLight px-2 py-0.5 rounded">
                {match.currentPeriod}
              </span>
            )}
          </div>

          {/* House B */}
          <div className="col-span-5 flex flex-col items-center sm:items-start text-center sm:text-left">
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-base sm:text-lg text-gray-900 tracking-tight">
                {houseB.name}
              </span>
              <span
                className="w-3.5 h-3.5 rounded-full inline-block shadow-sm"
                style={{ backgroundColor: houseB.color }}
              ></span>
            </div>
            <span className="text-xs text-gray-500 font-semibold uppercase">{houseB.shortName}</span>
          </div>
        </div>

        {/* Sport-Specific Details Bar */}
        {extra && Object.keys(extra).length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-600 bg-gray-100/70 p-2.5 rounded-md">
            {/* Volleyball Sets */}
            {extra.sets && Array.isArray(extra.sets) && (
              <div className="flex items-center justify-center space-x-3 font-semibold">
                <span className="text-gray-500">Sets:</span>
                {extra.sets.map((s: any, idx: number) => (
                  <span key={idx} className="bg-white px-2 py-0.5 rounded border border-gray-300">
                    Set {s.set}: {s.a}-{s.b}
                  </span>
                ))}
              </div>
            )}

            {/* Cricket Overs / Wickets */}
            {extra.overs !== undefined && (
              <div className="flex items-center justify-center space-x-4 font-semibold text-gray-800">
                <span>Innings: {extra.innings || 1}</span>
                <span>Overs: {extra.overs}</span>
                <span>Wickets: {extra.wickets || 0}</span>
              </div>
            )}

            {/* Basketball Fouls & Timeouts */}
            {extra.foulsA !== undefined && (
              <div className="flex justify-between items-center text-[11px] font-semibold text-gray-600">
                <span>Fouls: {extra.foulsA} | TO: {extra.timeoutsA || 0}</span>
                <span>Fouls: {extra.foulsB} | TO: {extra.timeoutsB || 0}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Match Meta Footer */}
      {!compact && (
        <div className="bg-gray-100 px-4 py-2 text-[11px] text-gray-600 flex flex-wrap items-center justify-between border-t border-gray-200 font-medium">
          <div className="flex items-center space-x-3">
            {match.venue && (
              <span className="flex items-center space-x-1">
                <MapPin className="w-3 h-3 text-brand-primary" />
                <span>{match.venue.name}</span>
              </span>
            )}
            {match.umpire && (
              <span className="flex items-center space-x-1">
                <User className="w-3 h-3 text-blue-600" />
                <span>Umpire: {match.umpire.name}</span>
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <span>{match.date || ""}</span>
            <span>{match.time || ""}</span>
          </div>
        </div>
      )}
    </div>
  );
}
