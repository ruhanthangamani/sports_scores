"use client";

import React from "react";
import { Trophy, Calendar, Sparkles, Info } from "lucide-react";

/**
 * ==============================================================================
 * CHAMPIONSHIP RESULTS & STANDINGS (UPDATED OFFICIAL TALLY)
 * ==============================================================================
 * 41 Events: 39 Completed, 2 Pending (1500 W & 3000 W)
 * 
 * Scoring Rules:
 * - Games: Winner = 10 PTS | Runner-up = 5 PTS
 * - Athletics & Power Lifting (PL): Winner = 6 PTS | Runner-up = 4 PTS
 * 
 * Current Standings:
 * 1. Chinmayi    : 138 PTS (13 Gold, 8 Silver)
 * 2. Jyothirmayi : 125 PTS (9 Gold, 12 Silver)
 * 3. Sudhamayi   : 117 PTS (9 Gold, 11 Silver)
 * 4. Anandhamayi : 112 PTS (11 Gold, 4 Silver)
 */

// 1. OVERALL LEADERBOARD DATA (4 HOUSES)
const LEADERBOARD_DATA = [
  {
    rank: 1,
    name: "Chinmayi",
    shortName: "CH",
    color: "#2563EB", // Blue
    borderColor: "border-blue-500",
    badgeBg: "bg-blue-600",
    totalPoints: 138,
    gold: 13,
    silver: 8,
    bronze: 0,
  },
  {
    rank: 2,
    name: "Jyothirmayi",
    shortName: "JY",
    color: "#D97706", // Amber/Gold
    borderColor: "border-amber-500",
    badgeBg: "bg-amber-600",
    totalPoints: 125,
    gold: 9,
    silver: 12,
    bronze: 0,
  },
  {
    rank: 3,
    name: "Sudhamayi",
    shortName: "SU",
    color: "#16A34A", // Green
    borderColor: "border-green-500",
    badgeBg: "bg-green-600",
    totalPoints: 117,
    gold: 9,
    silver: 11,
    bronze: 0,
  },
  {
    rank: 4,
    name: "Anandhamayi",
    shortName: "AN",
    color: "#DC2626", // Red
    borderColor: "border-red-500",
    badgeBg: "bg-red-600",
    totalPoints: 112,
    gold: 11,
    silver: 4,
    bronze: 0,
  },
];

// 2. ALL CHAMPIONSHIP EVENTS & RESULTS
const CHAMPIONSHIP_EVENTS = [
  {
    id: "e1",
    sport: "Chess",
    gender: "Men",
    category: "Games",
    status: "COMPLETED",
    winner: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+10 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e2",
    sport: "Chess",
    gender: "Women",
    category: "Games",
    status: "COMPLETED",
    winner: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+10 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e3",
    sport: "Carroms",
    gender: "Men",
    category: "Games",
    status: "COMPLETED",
    winner: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+10 PTS",
    runnerUp: "Chinmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e4",
    sport: "Carroms",
    gender: "Women",
    category: "Games",
    status: "COMPLETED",
    winner: "Jyothirmayi",
    winnerColor: "#D97706",
    pointsEarned: "+10 PTS",
    runnerUp: "Sudhamayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e5",
    sport: "Badminton",
    gender: "Men",
    category: "Games",
    status: "COMPLETED",
    winner: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+10 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e6",
    sport: "Badminton",
    gender: "Women",
    category: "Games",
    status: "COMPLETED",
    winner: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+10 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e7",
    sport: "Table Tennis (TT)",
    gender: "Men",
    category: "Games",
    status: "COMPLETED",
    winner: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+10 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e8",
    sport: "Table Tennis (TT)",
    gender: "Women",
    category: "Games",
    status: "COMPLETED",
    winner: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+10 PTS",
    runnerUp: "Sudhamayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e9",
    sport: "Volleyball",
    gender: "Men",
    category: "Games",
    status: "COMPLETED",
    winner: "Sudhamayi",
    winnerColor: "#16A34A",
    pointsEarned: "+10 PTS",
    runnerUp: "Chinmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e10",
    sport: "Volleyball",
    gender: "Women",
    category: "Games",
    status: "COMPLETED",
    winner: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+10 PTS",
    runnerUp: "Sudhamayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e11",
    sport: "100m Sprint",
    gender: "Men",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Jyothirmayi",
    winnerColor: "#D97706",
    pointsEarned: "+6 PTS",
    runnerUp: "Sudhamayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e12",
    sport: "100m Sprint",
    gender: "Women",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Anandhamayi & Chinmayi",
    winnerColor: "#414042",
    pointsEarned: "+6 PTS each (Joint Winners)",
    runnerUp: null,
    runnerUpPoints: null,
  },
  {
    id: "e13",
    sport: "200m Sprint",
    gender: "Men",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Jyothirmayi",
    winnerColor: "#D97706",
    pointsEarned: "+6 PTS",
    runnerUp: "Sudhamayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e14",
    sport: "200m Sprint",
    gender: "Women",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+6 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e15",
    sport: "400m Race",
    gender: "Men",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+6 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e16",
    sport: "400m Race",
    gender: "Women",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Sudhamayi",
    winnerColor: "#16A34A",
    pointsEarned: "+6 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e17",
    sport: "800m Race",
    gender: "Men",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+6 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e18",
    sport: "800m Race",
    gender: "Women",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Jyothirmayi",
    winnerColor: "#D97706",
    pointsEarned: "+6 PTS",
    runnerUp: "Chinmayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e19",
    sport: "Handball",
    gender: "Men",
    category: "Games",
    status: "COMPLETED",
    winner: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+10 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e20",
    sport: "Cricket",
    gender: "Men",
    category: "Games",
    status: "COMPLETED",
    winner: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+10 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e21",
    sport: "Cricket",
    gender: "Women",
    category: "Games",
    status: "COMPLETED",
    winner: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+10 PTS",
    runnerUp: "Chinmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e22",
    sport: "Throwball",
    gender: "Women",
    category: "Games",
    status: "COMPLETED",
    winner: "Sudhamayi",
    winnerColor: "#16A34A",
    pointsEarned: "+10 PTS",
    runnerUp: "Anandhamayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e23",
    sport: "Discus Throw",
    gender: "Men",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Jyothirmayi",
    winnerColor: "#D97706",
    pointsEarned: "+6 PTS",
    runnerUp: "Chinmayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e24",
    sport: "Discus Throw",
    gender: "Women",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Anandhamayi & Sudhamayi",
    winnerColor: "#414042",
    pointsEarned: "+6 PTS each (Joint Winners)",
    runnerUp: null,
    runnerUpPoints: null,
  },
  {
    id: "e25",
    sport: "Shot Put",
    gender: "Men",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Chinmayi & Sudhamayi",
    winnerColor: "#414042",
    pointsEarned: "+6 PTS each (Joint Winners)",
    runnerUp: null,
    runnerUpPoints: null,
  },
  {
    id: "e26",
    sport: "Shot Put",
    gender: "Women",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Sudhamayi",
    winnerColor: "#16A34A",
    pointsEarned: "+6 PTS",
    runnerUp: "Chinmayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e27",
    sport: "Javelin Throw",
    gender: "Men",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Jyothirmayi",
    winnerColor: "#D97706",
    pointsEarned: "+6 PTS",
    runnerUp: "Sudhamayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e28",
    sport: "Javelin Throw",
    gender: "Women",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+6 PTS",
    runnerUp: "Jyothirmayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e29",
    sport: "Hammer Throw",
    gender: "Men",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Sudhamayi",
    winnerColor: "#16A34A",
    pointsEarned: "+6 PTS",
    runnerUp: null,
    runnerUpPoints: null,
  },
  {
    id: "e30",
    sport: "Football",
    gender: "Men",
    category: "Games",
    status: "COMPLETED",
    winner: "Sudhamayi",
    winnerColor: "#16A34A",
    pointsEarned: "+10 PTS",
    runnerUp: "Anandhamayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e31",
    sport: "Kho Kho",
    gender: "Men",
    category: "Games",
    status: "COMPLETED",
    winner: "Jyothirmayi",
    winnerColor: "#D97706",
    pointsEarned: "+10 PTS",
    runnerUp: "Sudhamayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e32",
    sport: "Kho Kho",
    gender: "Women",
    category: "Games",
    status: "COMPLETED",
    winner: "Anandhamayi",
    winnerColor: "#DC2626",
    pointsEarned: "+10 PTS",
    runnerUp: "Chinmayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e33",
    sport: "Powerlifting (PL)",
    gender: "Men",
    category: "Athletics & Power Lifting",
    status: "COMPLETED",
    winner: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+6 PTS",
    runnerUp: "Anandhamayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e34",
    sport: "Powerlifting (PL)",
    gender: "Women",
    category: "Athletics & Power Lifting",
    status: "COMPLETED",
    winner: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+6 PTS",
    runnerUp: "Anandhamayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e35",
    sport: "Basketball",
    gender: "Men",
    category: "Games",
    status: "COMPLETED",
    winner: "Jyothirmayi",
    winnerColor: "#D97706",
    pointsEarned: "+10 PTS",
    runnerUp: "Sudhamayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e36",
    sport: "Basketball",
    gender: "Women",
    category: "Games",
    status: "COMPLETED",
    winner: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+10 PTS",
    runnerUp: "Sudhamayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e37",
    sport: "Kabaddi",
    gender: "Men",
    category: "Games",
    status: "COMPLETED",
    winner: "Jyothirmayi",
    winnerColor: "#D97706",
    pointsEarned: "+10 PTS",
    runnerUp: "Sudhamayi",
    runnerUpPoints: "+5 PTS",
  },
  {
    id: "e38",
    sport: "1500m Race",
    gender: "Men",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Chinmayi",
    winnerColor: "#2563EB",
    pointsEarned: "+6 PTS",
    runnerUp: "Sudhamayi",
    runnerUpPoints: "+4 PTS",
  },
  {
    id: "e39",
    sport: "1500m Race",
    gender: "Women",
    category: "Athletics",
    status: "PENDING",
    winner: "No result entered",
    winnerColor: "#6B7280",
    pointsEarned: "—",
    runnerUp: null,
    runnerUpPoints: null,
  },
  {
    id: "e40",
    sport: "3000m Race",
    gender: "Women",
    category: "Athletics",
    status: "PENDING",
    winner: "No result entered",
    winnerColor: "#6B7280",
    pointsEarned: "—",
    runnerUp: null,
    runnerUpPoints: null,
  },
  {
    id: "e41",
    sport: "5000m Race",
    gender: "Men",
    category: "Athletics",
    status: "COMPLETED",
    winner: "Sudhamayi",
    winnerColor: "#16A34A",
    pointsEarned: "+6 PTS",
    runnerUp: "Chinmayi",
    runnerUpPoints: "+4 PTS",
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
            <span>OFFICIAL INTER-HOUSE CHAMPIONSHIP RESULTS</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight uppercase">
            CHAMPIONSHIP RESULTS & STANDINGS
          </h1>

          <p className="text-sm text-gray-300 max-w-3xl leading-relaxed">
            Updated official standings and complete event results across all 4 houses: <strong>Chinmayi</strong>, <strong>Jyothirmayi</strong>, <strong>Sudhamayi</strong>, and <strong>Anandhamayi</strong>.
          </p>
        </div>
      </div>

      {/* ----------------------------------------------------------------------
          OFFICIAL POINT SYSTEM RULES TABLE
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
                  <span>Games (Football, Cricket, Basketball, Volleyball, Chess, Carroms, Badminton, TT, Handball, Kho Kho, Kabaddi, Throwball)</span>
                </td>
                <td className="p-3.5 text-center font-extrabold text-[#A4123F] text-base">10</td>
                <td className="p-3.5 text-center font-bold text-gray-700 text-base">5</td>
                <td className="p-3.5 text-center text-gray-400 font-bold text-base">—</td>
              </tr>
              <tr className="hover:bg-gray-50 transition">
                <td className="p-3.5 font-bold text-gray-900 flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-[#A4123F]"></span>
                  <span>Athletics and Power Lifting (Sprints, Races, Throws, Powerlifting)</span>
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
              <div className="bg-gray-50 rounded-xl p-3 grid grid-cols-2 gap-2 text-center border text-xs font-extrabold">
                <div className="bg-amber-50 text-amber-900 p-2 rounded-lg border border-amber-200">
                  <div className="text-base">🥇</div>
                  <div>{house.gold} Gold / Wins</div>
                </div>
                <div className="bg-gray-100 text-gray-800 p-2 rounded-lg border border-gray-300">
                  <div className="text-base">🥈</div>
                  <div>{house.silver} Runners</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ----------------------------------------------------------------------
          SECTION 2: ALL COMPLETED & PENDING EVENTS
         ---------------------------------------------------------------------- */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="w-6 h-6 text-[#A4123F]" />
            <h2 className="text-2xl font-extrabold text-gray-900 uppercase tracking-tight">
              EVENT RESULTS & WINNERS (41 EVENTS)
            </h2>
          </div>
          <span className="text-xs font-bold text-[#A4123F] bg-[#FDF2F5] px-3 py-1.5 rounded-lg border border-[#A4123F]/20">
            39 Completed • 2 Pending
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-200">
            {CHAMPIONSHIP_EVENTS.map((event) => (
              <div key={event.id} className="p-4 sm:p-5 hover:bg-gray-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start space-x-3 sm:space-x-4">
                  <div className="w-10 h-10 rounded-xl bg-[#414042] text-white flex items-center justify-center font-black text-sm shrink-0">
                    🏆
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="bg-[#A4123F] text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">
                        {event.sport}
                      </span>
                      <span className="text-xs font-extrabold text-gray-700">({event.gender})</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-600 border">
                        {event.category}
                      </span>
                    </div>
                    <div className="text-base font-extrabold text-gray-900">
                      Winner: {event.winner} {event.runnerUp ? `| Runner-up: ${event.runnerUp}` : ""}
                    </div>
                    <div className={`text-xs font-bold ${event.status === "COMPLETED" ? "text-green-700" : "text-amber-600"}`}>
                      {event.status === "COMPLETED" ? "✓ OFFICIALLY COMPLETED" : "⏳ NO RESULT ENTERED"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:items-end justify-center space-y-1 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0">
                  <div className="flex items-center space-x-2">
                    <div className="px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-sm flex items-center space-x-1.5" style={{ backgroundColor: event.winnerColor }}>
                      <span>🥇 {event.winner}</span>
                      <span className="bg-black/20 text-white px-1.5 py-0.5 rounded text-[10px]">{event.pointsEarned}</span>
                    </div>
                  </div>
                  {event.runnerUp && (
                    <div className="text-xs text-gray-600 font-semibold">
                      Runner-up: <strong>{event.runnerUp}</strong> ({event.runnerUpPoints})
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
