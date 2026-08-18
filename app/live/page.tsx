"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Radio, RefreshCw, Calendar, MapPin, User, ChevronRight } from "lucide-react";
import RealtimeSSEListener from "@/components/RealtimeSSEListener";
import SportScoreboard from "@/components/SportScoreboard";

export default function LivePage() {
  const [liveMatches, setLiveMatches] = useState<any[]>([]);
  const [upcomingMatches, setUpcomingMatches] = useState<any[]>([]);
  const [recentCompleted, setRecentCompleted] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLiveMatches();
  }, []);

  const fetchLiveMatches = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/public/live");
      const data = await res.json();
      setLiveMatches(data.liveMatches || []);
      setUpcomingMatches(data.upcomingMatches || []);
      setRecentCompleted(data.recentCompleted || []);
    } catch (err) {
      console.error("Live fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMatchUpdate = (updatedMatch: any) => {
    setLiveMatches((prev) => {
      const exists = prev.some((m) => m.id === updatedMatch.id);
      if (exists) {
        if (updatedMatch.status === "COMPLETED") {
          return prev.filter((m) => m.id !== updatedMatch.id);
        }
        return prev.map((m) => (m.id === updatedMatch.id ? updatedMatch : m));
      } else if (updatedMatch.status === "LIVE") {
        return [updatedMatch, ...prev];
      }
      return prev;
    });
  };

  return (
    <div className="space-y-8">
      <RealtimeSSEListener onMatchUpdate={handleMatchUpdate} />

      {/* Header Banner */}
      <div className="bg-brand-secondary text-white p-6 rounded-2xl shadow-md border-l-8 border-brand-primary flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-red-600/30 text-red-200 text-xs font-bold px-3 py-1 rounded-full uppercase mb-2">
            <span className="w-2 h-2 rounded-full bg-red-500 live-dot"></span>
            <span>REAL-TIME LIVE TICKER</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight uppercase">LIVE MATCHES</h1>
          <p className="text-xs text-gray-300">
            Scores update automatically without page refresh. Powered by Real-Time Engine.
          </p>
        </div>
        <button
          onClick={fetchLiveMatches}
          className="bg-brand-primary hover:bg-brand-primaryHover text-white px-4 py-2 rounded-lg font-bold text-xs flex items-center space-x-1.5 shadow"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>FORCE REFRESH</span>
        </button>
      </div>

      {/* Currently Active Live Matches */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold text-gray-900 flex items-center space-x-2 uppercase">
          <Radio className="w-5 h-5 text-brand-primary live-dot" />
          <span>ACTIVE NOW ({liveMatches.length})</span>
        </h2>

        {liveMatches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {liveMatches.map((match) => (
              <div key={match.id} className="relative group">
                <SportScoreboard match={match} />
                <Link
                  href={`/live/${match.id}`}
                  className="mt-2 text-xs font-bold text-brand-primary hover:text-brand-primaryHover flex items-center justify-end space-x-1 bg-white p-2 rounded-lg border border-gray-200 shadow-sm"
                >
                  <span>FULL LIVE DETAILS & PLAY-BY-PLAY TIMELINE</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white p-8 rounded-xl text-center border border-gray-200 shadow-sm space-y-3">
            <div className="text-4xl">🏟️</div>
            <h3 className="text-lg font-bold text-gray-800">NO LIVE MATCHES AT THIS MOMENT</h3>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              All currently scheduled matches will appear here automatically as soon as the official umpire kicks off the match timer.
            </p>
          </div>
        )}
      </div>

      {/* Upcoming Matches Preview */}
      <div className="space-y-4 pt-4 border-t border-gray-200">
        <h2 className="text-xl font-extrabold text-gray-900 uppercase">UPCOMING SCHEDULED MATCHES</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {upcomingMatches.map((match) => (
            <div key={match.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-2">
              <div className="flex justify-between text-xs font-bold text-gray-500 border-b pb-2">
                <span className="text-brand-primary">{match.event?.sport?.name}</span>
                <span>{match.stage}</span>
              </div>
              <div className="text-base font-extrabold text-gray-900 flex justify-between items-center py-1">
                <span style={{ color: match.houseA?.color }}>{match.houseA?.name}</span>
                <span className="text-xs text-gray-400 font-sans">VS</span>
                <span style={{ color: match.houseB?.color }}>{match.houseB?.name}</span>
              </div>
              <div className="text-xs text-gray-500 flex justify-between font-medium pt-1">
                <span>{match.date} @ {match.time}</span>
                <span>{match.venue?.name || "Main Court"}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
