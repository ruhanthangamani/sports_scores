"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, MapPin, User, Shield, Radio, CheckCircle } from "lucide-react";
import RealtimeSSEListener from "@/components/RealtimeSSEListener";

export default function LiveMatchDetailPage() {
  const { matchId } = useParams();
  const [match, setMatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (matchId) fetchMatchDetails();
  }, [matchId]);

  const fetchMatchDetails = async () => {
    try {
      const res = await fetch(`/api/public/live?matchId=${matchId}`);
      const data = await res.json();
      setMatch(data.match);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMatchUpdate = (updatedMatch: any) => {
    if (updatedMatch.id === matchId) {
      setMatch(updatedMatch);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-gray-500 font-bold">
        Loading live match details...
      </div>
    );
  }

  if (!match) {
    return (
      <div className="p-12 text-center space-y-4">
        <h2 className="text-xl font-bold text-gray-800">Match not found</h2>
        <Link href="/live" className="text-brand-primary font-bold text-sm underline">
          ← Return to Live Matches
        </Link>
      </div>
    );
  }

  const houseA = match.houseA;
  const houseB = match.houseB;

  return (
    <div className="space-y-6">
      <RealtimeSSEListener onMatchUpdate={handleMatchUpdate} />

      <Link
        href="/live"
        className="inline-flex items-center space-x-1.5 text-xs font-bold text-brand-primary hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>BACK TO LIVE DASHBOARD</span>
      </Link>

      {/* Main Score Board Banner */}
      <div className="bg-brand-secondary text-white rounded-2xl shadow-xl p-6 sm:p-8 space-y-6 border-b-8 border-brand-primary">
        <div className="flex flex-wrap items-center justify-between text-xs font-semibold gap-2 border-b border-gray-700 pb-4">
          <div className="flex items-center space-x-2">
            <span className="bg-brand-primary text-white px-2.5 py-1 rounded text-xs font-bold uppercase">
              {match.event?.sport?.name}
            </span>
            <span className="text-gray-200 text-sm font-bold">{match.event?.name}</span>
            <span className="text-gray-400">({match.stage})</span>
          </div>

          <div className="flex items-center space-x-2">
            {match.status === "LIVE" ? (
              <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-extrabold flex items-center space-x-1.5 shadow">
                <span className="w-2 h-2 rounded-full bg-white live-dot"></span>
                <span>LIVE IN PROGRESS</span>
              </span>
            ) : (
              <span className="bg-green-700 text-white px-3 py-1 rounded-full text-xs font-extrabold">
                {match.status}
              </span>
            )}
          </div>
        </div>

        {/* Big Score Cards */}
        <div className="grid grid-cols-12 items-center gap-4 py-4">
          {/* House A */}
          <div className="col-span-5 flex flex-col items-center sm:items-end text-center sm:text-right">
            <span className="text-xl sm:text-3xl font-extrabold tracking-tight text-white mb-1">
              {houseA.name}
            </span>
            <span className="text-xs text-gray-300 font-bold uppercase tracking-wider">{houseA.shortName}</span>
          </div>

          {/* Center Scores */}
          <div className="col-span-2 flex flex-col items-center justify-center">
            <div className="bg-brand-primary text-white px-6 py-3 rounded-2xl font-mono text-4xl sm:text-6xl font-extrabold shadow-inner border border-brand-primaryLight/30">
              {match.scoreA} - {match.scoreB}
            </div>
            {match.currentPeriod && (
              <span className="mt-2 bg-amber-400 text-black px-3 py-0.5 rounded-full text-xs font-extrabold uppercase">
                {match.currentPeriod}
              </span>
            )}
          </div>

          {/* House B */}
          <div className="col-span-5 flex flex-col items-center sm:items-start text-center sm:text-left">
            <span className="text-xl sm:text-3xl font-extrabold tracking-tight text-white mb-1">
              {houseB.name}
            </span>
            <span className="text-xs text-gray-300 font-bold uppercase tracking-wider">{houseB.shortName}</span>
          </div>
        </div>

        {/* Venue & Umpire Info */}
        <div className="bg-black/40 p-3 rounded-xl flex flex-wrap items-center justify-between text-xs text-gray-300 font-medium">
          <div className="flex items-center space-x-4">
            {match.venue && (
              <span className="flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-brand-primaryLight" />
                <span>Venue: {match.venue.name}</span>
              </span>
            )}
            {match.umpire && (
              <span className="flex items-center space-x-1">
                <User className="w-3.5 h-3.5 text-blue-400" />
                <span>Umpire: {match.umpire.name}</span>
              </span>
            )}
          </div>
          <div>Scheduled: {match.date} @ {match.time}</div>
        </div>
      </div>

      {/* Live Play-by-Play Event Timeline */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 space-y-4">
        <h3 className="text-lg font-extrabold text-gray-900 uppercase tracking-tight border-b pb-3 flex items-center space-x-2">
          <Radio className="w-5 h-5 text-brand-primary live-dot" />
          <span>LIVE MATCH PLAY-BY-PLAY TIMELINE</span>
        </h3>

        {match.matchEvents && match.matchEvents.length > 0 ? (
          <div className="space-y-3">
            {match.matchEvents.map((evt: any) => (
              <div
                key={evt.id}
                className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-100 text-xs font-semibold"
              >
                <div className="w-2 h-2 rounded-full bg-brand-primary mt-1.5"></div>
                <div className="flex-1">
                  <div className="text-gray-900 font-bold">{evt.description}</div>
                  <div className="text-gray-400 text-[10px]">
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-500 italic">No score events recorded yet in this match.</p>
        )}
      </div>
    </div>
  );
}
