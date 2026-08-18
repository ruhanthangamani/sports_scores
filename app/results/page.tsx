"use client";

import React from "react";
import { Trophy, Calendar, Sparkles, Info } from "lucide-react";

/**
 * ==============================================================================
 * MORNING STATUS UPDATE — 18TH AUGUST 2026
 * ==============================================================================
 * Officially Completed Indoor & Racket Sports:
 * - Badminton (Men & Women)
 * - Table Tennis (Men & Women)
 * - Carroms (Men & Women)
 * - Chess (Men & Women)
 * 
 * House Points Summary:
 * 1. Anandhamayi : 40 PTS (4 Gold)
 * 2. Chinmayi    : 35 PTS (3 Gold, 1 Silver)
 * 3. Jyothirmayi : 35 PTS (1 Gold, 5 Silver)
 * 4. Sudhamayi   : 10 PTS (2 Silver)
 */

// 1. OVERALL LEADERBOARD DATA (4 HOUSES)
const LEADERBOARD_DATA = [
  {
    rank: 1,
    name: "Anandhamayi",
    shortName: "AN",
    color: "#DC2626", // Red
    borderColor: "border-red-500",
    badgeBg: "bg-red-600",
    totalPoints: 40,
    gold: 4,
    silver: 0,
    bronze: 0,
  },
  {
    rank: 2,
    name: "Chinmayi",
    shortName: "CH",
    color: "#2563EB", // Blue
    borderColor: "border-blue-500",
    badgeBg: "bg-blue-600",
    totalPoints: 35,
    gold: 3,
    silver: 1,
    bronze: 0,
  },
  {
    rank: 2,
    name: "Jyothirmayi",
    shortName: "JY",
    color: "#D97706", // Yellow/Gold
    borderColor: "border-amber-500",
    badgeBg: "bg-amber-600",
    totalPoints: 35,
    gold: 1,
    silver: 5,
    bronze: 0,
  },
  {
    rank: 4,
    name: "Sudhamayi",
    shortName: "SU",
    color: "#16A34A", // Green
    borderColor: "border-green-500",
    badgeBg: "bg-green-600",
    totalPoints: 10,
    gold: 0,
    silver: 2,
    bronze: 0,
  },
];

// 2. OFFICIALLY COMPLETED EVENTS & TODAY'S WINNERS (18TH AUGUST 2026)
const GAMES_PLAYED_TODAY = [
  {
    id: "g1",
    sport: "Badminton",
    category: "Games",
    gender: "Men",
    stage: "Final Match",
    status: "OFFICIALLY COMPLETED",
    winnerHouse: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+10 PTS",
    runnerUpHouse: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "g2",
    sport: "Badminton",
    category: "Games",
    gender: "Women",
    stage: "Final Match",
    status: "OFFICIALLY COMPLETED",
    winnerHouse: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+10 PTS",
    runnerUpHouse: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "g3",
    sport: "Table Tennis (TT)",
    category: "Games",
    gender: "Men",
    stage: "Final Match",
    status: "OFFICIALLY COMPLETED",
    winnerHouse: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+10 PTS",
    runnerUpHouse: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "g4",
    sport: "Table Tennis (TT)",
    category: "Games",
    gender: "Women",
    stage: "Final Match",
    status: "OFFICIALLY COMPLETED",
    winnerHouse: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+10 PTS",
    runnerUpHouse: "Sudhamayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "g5",
    sport: "Carroms",
    category: "Games",
    gender: "Men",
    stage: "Final Match",
    status: "OFFICIALLY COMPLETED",
    winnerHouse: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+10 PTS",
    runnerUpHouse: "Chinmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "g6",
    sport: "Carroms",
    category: "Games",
    gender: "Women",
    stage: "Final Match",
    status: "OFFICIALLY COMPLETED",
    winnerHouse: "Jyothirmayi",
    winnerColor: "#D97706",
    pointsEarned: "+10 PTS",
    runnerUpHouse: "Sudhamayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "g7",
    sport: "Chess",
    category: "Games",
    gender: "Men",
    stage: "Final Match",
    status: "OFFICIALLY COMPLETED",
    winnerHouse: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+10 PTS",
    runnerUpHouse: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "g8",
    sport: "Chess",
    category: "Games",
    gender: "Women",
    stage: "Final Match",
    status: "OFFICIALLY COMPLETED",
    winnerHouse: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+10 PTS",
    runnerUpHouse: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
];

export default function StaticResultsPage() {
  return (
    <div className="space-y-10 pb-12 max-w-6xl mx-auto">
      {/* ----------------------------------------------------------------------
          HEADER BANNER (BRAND COLOUR PALETTE: #A4123F & #414042)
         ---------------------------------------------------------------------- */}
      <div className="bg-[#414042] text-white p-6 sm:p-8 rounded-3xl shadow-xl border-l-8 border-[#A4123F] relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-6 -translate-y-6">
          <Trophy className="w-64 h-64 text-white" />
        </div>

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center space-x-2 bg-[#A4123F] text-white text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider shadow">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>MORNING STATUS UPDATE • 18TH AUGUST 2026</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight uppercase">
            CHAMPIONSHIP RESULTS & STANDINGS
          </h1>

          <p className="text-sm text-gray-300 max-w-3xl leading-relaxed">
            Official morning update for <strong>18th August 2026</strong>. Badminton, Table Tennis (TT), Carrom, and Chess events have officially concluded for both Men & Women categories.
          </p>
        </div>
      </div>

      {/* ----------------------------------------------------------------------
          OFFICIAL POINT SYSTEM RULES TABLE (FROM UPLOADED IMAGE)
         ---------------------------------------------------------------------- */}
      <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200 space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#FDF2F5] text-[#A4123F] rounded-lg">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-gray-900 uppercase">Point System</h2>
              <p className="text-xs text-gray-500">Official tournament points distribution rule</p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#A4123F] bg-[#FDF2F5] px-3 py-1 rounded-full border border-[#A4123F]/20">
            Rulebook Standard
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#414042] text-white text-xs uppercase font-extrabold">
                <th className="p-3.5 rounded-l-lg">Event</th>
                <th className="p-3.5 text-center text-amber-300">Winners</th>
                <th className="p-3.5 text-center text-gray-300">Runners</th>
                <th className="p-3.5 text-center text-amber-600 rounded-r-lg">Third</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 font-semibold text-gray-800">
              <tr className="hover:bg-gray-50 transition">
                <td className="p-3.5 font-bold text-gray-900 flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-[#A4123F]"></span>
                  <span>Games (Badminton, TT, Carroms, Chess, etc.)</span>
                </td>
                <td className="p-3.5 text-center font-extrabold text-[#A4123F] text-base">10</td>
                <td className="p-3.5 text-center font-bold text-gray-700 text-base">5</td>
                <td className="p-3.5 text-center text-gray-400 font-bold text-base">—</td>
              </tr>
              <tr className="hover:bg-gray-50 transition">
                <td className="p-3.5 font-bold text-gray-900 flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-[#A4123F]"></span>
                  <span>Athletics and Power Lifting</span>
                </td>
                <td className="p-3.5 text-center font-extrabold text-[#A4123F] text-base">6</td>
                <td className="p-3.5 text-center font-bold text-gray-700 text-base">4</td>
                <td className="p-3.5 text-center font-bold text-amber-700 text-base">2</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ----------------------------------------------------------------------
          SECTION 1: OVERALL HOUSE LEADERBOARD (4 HOUSES)
         ---------------------------------------------------------------------- */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            <h2 className="text-2xl font-extrabold text-gray-900 uppercase tracking-tight">
              OVERALL HOUSE LEADERBOARD
            </h2>
          </div>
          <span className="text-xs font-bold text-gray-500 bg-white px-3 py-1.5 rounded-lg border shadow-sm">
            4 Houses Standing
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {LEADERBOARD_DATA.map((house) => (
            <div
              key={house.name}
              className={`bg-white rounded-2xl p-5 shadow-md border-2 ${house.borderColor} relative overflow-hidden flex flex-col justify-between space-y-4 hover:shadow-lg transition`}
            >
              {/* Rank Banner Badge */}
              <div className="flex items-center justify-between">
                <span className={`text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider ${house.badgeBg}`}>
                  RANK #{house.rank}
                </span>
                <span className="font-mono text-2xl font-black text-gray-900">{house.totalPoints} <span className="text-xs font-bold text-gray-500">PTS</span></span>
              </div>

              {/* House Name & Color indicator */}
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="w-4 h-4 rounded-full border border-black/20" style={{ backgroundColor: house.color }}></span>
                  <h3 className="text-xl font-black text-gray-900 uppercase">{house.name}</h3>
                </div>
                <p className="text-xs text-gray-500 font-semibold">Short Code: {house.shortName}</p>
              </div>

              {/* Medal Tally */}
              <div className="bg-gray-50 rounded-xl p-3 grid grid-cols-3 gap-2 text-center border text-xs font-extrabold">
                <div className="bg-amber-50 text-amber-900 p-1.5 rounded-lg border border-amber-200">
                  <div className="text-base">🥇</div>
                  <div>{house.gold} Gold</div>
                </div>
                <div className="bg-gray-100 text-gray-800 p-1.5 rounded-lg border border-gray-300">
                  <div className="text-base">🥈</div>
                  <div>{house.silver} Silver</div>
                </div>
                <div className="bg-amber-900/10 text-amber-900 p-1.5 rounded-lg border border-amber-800/20">
                  <div className="text-base">🥉</div>
                  <div>{house.bronze} Bronze</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ----------------------------------------------------------------------
          SECTION 2: OFFICIALLY COMPLETED EVENTS & WINNERS (18TH AUGUST 2026)
         ---------------------------------------------------------------------- */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="w-6 h-6 text-[#A4123F]" />
            <h2 className="text-2xl font-extrabold text-gray-900 uppercase tracking-tight">
              COMPLETED EVENTS & TODAY&apos;S WINNERS
            </h2>
          </div>
          <span className="text-xs font-bold text-[#A4123F] bg-[#FDF2F5] px-3 py-1.5 rounded-lg border border-[#A4123F]/20">
            8 Completed Finals (18 Aug 2026)
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-200">
            {GAMES_PLAYED_TODAY.map((game) => (
              <div key={game.id} className="p-4 sm:p-5 hover:bg-gray-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start space-x-3 sm:space-x-4">
                  <div className="w-10 h-10 rounded-xl bg-[#414042] text-white flex items-center justify-center font-black text-sm shrink-0">
                    🏆
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="bg-[#A4123F] text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">
                        {game.sport}
                      </span>
                      <span className="text-xs font-extrabold text-gray-700">({game.gender} • {game.stage})</span>
                    </div>
                    <div className="text-base font-extrabold text-gray-900">
                      Winner: {game.winnerHouse} vs Runner-up: {game.runnerUpHouse}
                    </div>
                    <div className="text-xs text-green-700 font-bold">
                      ✓ {game.status}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:items-end justify-center space-y-1 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0">
                  <div className="flex items-center space-x-2">
                    <div className="px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-sm flex items-center space-x-1.5" style={{ backgroundColor: game.winnerColor }}>
                      <span>🥇 Winner: {game.winnerHouse}</span>
                      <span className="bg-black/20 text-white px-1.5 py-0.5 rounded text-[10px]">{game.pointsEarned}</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-600 font-semibold">
                    Runner-up: <strong>{game.runnerUpHouse}</strong> ({game.runnerUpPoints})
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
