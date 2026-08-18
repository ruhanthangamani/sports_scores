"use client";

import { useEffect, useState } from "react";
import { Award, Shield, AlertCircle, RefreshCw, Trophy } from "lucide-react";
import RealtimeSSEListener from "@/components/RealtimeSSEListener";

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [sports, setSports] = useState<any[]>([]);
  const [selectedSportId, setSelectedSportId] = useState<string>("");
  const [tournament, setTournament] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, [selectedSportId]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const url = selectedSportId
        ? `/api/public/leaderboard?sportId=${selectedSportId}`
        : "/api/public/leaderboard";
      const res = await fetch(url);
      const data = await res.json();
      setLeaderboard(data.leaderboard || []);
      if (data.sports) setSports(data.sports);
      if (data.tournament) setTournament(data.tournament);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaderboardUpdate = (updated: any) => {
    if (!selectedSportId) {
      setLeaderboard(updated);
    }
  };

  const champion = leaderboard.length > 0 ? leaderboard[0] : null;

  return (
    <div className="space-y-8">
      <RealtimeSSEListener onLeaderboardUpdate={handleLeaderboardUpdate} />

      {/* Header Banner */}
      <div className="bg-brand-secondary text-white p-6 sm:p-8 rounded-2xl shadow-lg border-b-8 border-brand-primary flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-amber-500/20 text-amber-300 text-xs font-extrabold px-3 py-1 rounded-full uppercase mb-2 border border-amber-500/30">
            <Award className="w-3.5 h-3.5" />
            <span>OFFICIAL SCOREBOARD</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight uppercase">
            FINAL HOUSE-WISE SCORE
          </h1>
          <p className="text-xs text-gray-300">
            Calculated automatically from official verified match and event results.
          </p>
        </div>

        {/* Sport-wise Filter Dropdown */}
        <div className="flex items-center space-x-2 bg-black/40 p-2 rounded-xl border border-gray-700">
          <label className="text-xs font-bold text-gray-300 uppercase">Filter Sport:</label>
          <select
            value={selectedSportId}
            onChange={(e) => setSelectedSportId(e.target.value)}
            className="bg-gray-800 text-white text-xs font-bold p-2 rounded border border-gray-600 focus:outline-none"
          >
            <option value="">OVERALL CHAMPIONSHIP</option>
            {sports.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Championship Winner Spotlight Box */}
      {champion && !selectedSportId && (
        <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white p-6 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 border-2 border-amber-300">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white text-amber-600 rounded-full flex items-center justify-center text-4xl shadow-inner font-extrabold">
              🏆
            </div>
            <div>
              <div className="text-xs uppercase font-extrabold text-amber-200 tracking-wider">
                CURRENT CHAMPIONSHIP LEADER
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight">{champion.name}</h2>
              <div className="text-xs font-semibold text-amber-100 mt-0.5">
                Total Score: <strong className="text-white text-base">{champion.points} PTS</strong> | 🥇 {champion.goldCount} Gold, 🥈 {champion.silverCount} Silver, 🥉 {champion.bronzeCount} Bronze
              </div>
            </div>
          </div>
          <div className="text-right bg-black/20 px-6 py-3 rounded-xl border border-white/20">
            <div className="text-[10px] uppercase font-bold tracking-widest text-amber-200">RANK</div>
            <div className="text-4xl font-extrabold font-mono">#1</div>
          </div>
        </div>
      )}

      {/* Main Leaderboard Table */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden">
        <div className="p-4 bg-gray-100 border-b border-gray-200 flex items-center justify-between">
          <h2 className="font-extrabold text-gray-900 uppercase text-sm">
            {selectedSportId ? "SPORT-SPECIFIC HOUSE STANDINGS" : "OVERALL CHAMPIONSHIP SCOREBOARD"}
          </h2>
          <span className="text-xs text-gray-500 font-semibold">
            Updated Live
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-brand-secondary text-white text-xs uppercase font-extrabold tracking-wider">
                <th className="p-3.5 text-center">RANK</th>
                <th className="p-3.5">HOUSE</th>
                <th className="p-3.5 text-center">GOLD 🥇</th>
                <th className="p-3.5 text-center">SILVER 🥈</th>
                <th className="p-3.5 text-center">BRONZE 🥉</th>
                <th className="p-3.5 text-center bg-brand-primary text-white">TOTAL POINTS</th>
                <th className="p-3.5 text-center">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm font-semibold">
              {leaderboard.map((house, idx) => (
                <tr
                  key={house.houseId}
                  className={`hover:bg-gray-50 transition ${
                    house.rank === 1 ? "bg-amber-50/50" : ""
                  }`}
                >
                  <td className="p-3.5 text-center font-mono font-extrabold text-base">
                    {house.rank === 1 ? "🥇 #1" : house.rank === 2 ? "🥈 #2" : house.rank === 3 ? "🥉 #3" : `#${house.rank}`}
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center space-x-2.5">
                      <span
                        className="w-4 h-4 rounded-full shadow-sm"
                        style={{ backgroundColor: house.color }}
                      ></span>
                      <span className="font-extrabold text-gray-900 text-base">{house.name}</span>
                      <span className="text-xs text-gray-400 font-mono">({house.shortName})</span>
                    </div>
                  </td>
                  <td className="p-3.5 text-center font-bold text-amber-600">{house.goldCount}</td>
                  <td className="p-3.5 text-center font-bold text-gray-600">{house.silverCount}</td>
                  <td className="p-3.5 text-center font-bold text-amber-700">{house.bronzeCount}</td>
                  <td className="p-3.5 text-center font-mono font-extrabold text-xl text-brand-primary bg-brand-primaryLight/40">
                    {house.points}
                  </td>
                  <td className="p-3.5 text-center text-xs">
                    {house.isTied ? (
                      <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded border border-amber-300">
                        TIED
                      </span>
                    ) : (
                      <span className="text-gray-400 font-mono text-[11px]">OFFICIAL</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
