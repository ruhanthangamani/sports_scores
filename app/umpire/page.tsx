"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Radio, Plus, Play, CheckCircle, Clock, Shield, Award, Trophy, Users, Zap, BookOpen } from "lucide-react";

export default function UmpireDashboard() {
  const [activeTab, setActiveTab] = useState<"MATCHES" | "DIRECT_RESULTS">("MATCHES");
  const [matches, setMatches] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Direct Result Form State
  const [selectedEventId, setSelectedEventId] = useState("");
  const [eventDetail, setEventDetail] = useState<any>(null);
  const [athleteEntries, setAthleteEntries] = useState<any[]>([]);
  const [submittingDirect, setSubmittingDirect] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [mRes, eRes] = await Promise.all([
        fetch("/api/umpire/matches"),
        fetch("/api/public/sports"),
      ]);

      const mData = await mRes.json();
      const eData = await eRes.json();

      setMatches(mData.matches || []);
      const allEvents: any[] = [];
      (eData.sports || []).forEach((s: any) => {
        (s.events || []).forEach((e: any) => {
          allEvents.push({ ...e, sport: s });
        });
      });
      setEvents(allEvents);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDirectEvent = async (eventId: string) => {
    setSelectedEventId(eventId);
    if (!eventId) return;

    try {
      const res = await fetch(`/api/admin/direct-results?eventId=${eventId}`);
      const d = await res.json();
      setEventDetail(d.event);

      const regs = d.event?.registrations || [];
      const existingDRs = d.event?.directResults || [];

      const initialEntries = regs.map((r: any, idx: number) => {
        const existing = existingDRs.find((dr: any) => dr.playerId === r.player.id);
        return {
          playerId: r.player.id,
          playerName: r.player.name,
          playerCode: r.player.playerId,
          houseId: r.house.id,
          houseName: r.house.name,
          houseColor: r.house.color,
          lane: existing?.lane || idx + 1,
          attempt1: existing?.attempt1 !== undefined && existing?.attempt1 !== null ? existing.attempt1 : "",
          attempt2: existing?.attempt2 !== undefined && existing?.attempt2 !== null ? existing.attempt2 : "",
          attempt3: existing?.attempt3 !== undefined && existing?.attempt3 !== null ? existing.attempt3 : "",
        };
      });

      setAthleteEntries(initialEntries);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEntryChange = (index: number, field: string, value: any) => {
    setAthleteEntries((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleSubmitDirectResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId || athleteEntries.length === 0) return;

    setSubmittingDirect(true);
    try {
      const res = await fetch("/api/admin/direct-results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: selectedEventId,
          entries: athleteEntries,
        }),
      });

      const d = await res.json();
      if (d.error) {
        alert(d.error);
      } else {
        alert("Official Direct Performance Result submitted and ranked successfully!");
        handleSelectDirectEvent(selectedEventId);
      }
    } catch (err) {
      alert("Failed to submit result");
    } finally {
      setSubmittingDirect(false);
    }
  };

  if (loading) return <div className="p-8 font-bold text-center">Loading Official Umpire Portal...</div>;

  const directEventsList = events.filter((e) => e.competitionType === "DIRECT_RESULT" || e.sport?.competitionType === "DIRECT_RESULT");

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-brand-secondary text-white p-6 rounded-2xl shadow-xl border-l-8 border-brand-primary flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 bg-brand-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase mb-2">
            <Radio className="w-3.5 h-3.5" />
            <span>OFFICIAL UMPIRE PORTAL</span>
          </div>
          <h1 className="text-3xl font-extrabold uppercase">MATCH & DIRECT RESULT CONTROL</h1>
          <p className="text-xs text-gray-300">
            Officiate match-based games or record track timing, field distances, and lifting attempts.
          </p>
        </div>

        <Link
          href="/sports/rules"
          className="bg-white text-gray-900 hover:bg-gray-100 px-4 py-2 rounded-lg font-bold text-xs flex items-center space-x-1.5 shadow"
        >
          <BookOpen className="w-4 h-4 text-brand-primary" />
          <span>VIEW RULES BOOK</span>
        </Link>
      </div>

      {/* Navigation Tabs: Match-Based vs Direct-Result */}
      <div className="flex border-b border-gray-200 bg-white rounded-t-xl overflow-hidden font-extrabold text-xs shadow-sm">
        <button
          onClick={() => setActiveTab("MATCHES")}
          className={`flex-1 py-3 px-4 text-center transition flex items-center justify-center space-x-2 border-b-2 ${
            activeTab === "MATCHES"
              ? "border-brand-primary text-brand-primary bg-brand-primaryLight/40"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>MATCH-BASED GAMES (BASKETBALL, FOOTBALL 7s, CHESS, ETC.)</span>
        </button>

        <button
          onClick={() => setActiveTab("DIRECT_RESULTS")}
          className={`flex-1 py-3 px-4 text-center transition flex items-center justify-center space-x-2 border-b-2 ${
            activeTab === "DIRECT_RESULTS"
              ? "border-brand-primary text-brand-primary bg-brand-primaryLight/40"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <Zap className="w-4 h-4 text-amber-600" />
          <span>DIRECT-RESULT SPORTS (ATHLETICS, POWERLIFTING, WEIGHTLIFTING)</span>
        </button>
      </div>

      {/* TAB 1: MATCH-BASED GAMES */}
      {activeTab === "MATCHES" && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl shadow-md border border-gray-200">
            <h2 className="text-lg font-extrabold text-gray-900 uppercase border-b pb-3 mb-4">
              ASSIGNED MATCHES ({matches.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matches.map((m) => (
                <div key={m.id} className="bg-gray-50 rounded-xl p-4 border border-gray-200 space-y-3">
                  <div className="flex justify-between items-center text-xs font-extrabold">
                    <span className="bg-brand-primary text-white px-2 py-0.5 rounded uppercase">
                      {m.event?.sport?.name}
                    </span>
                    <span className="text-gray-500">{m.stage} • {m.date}</span>
                  </div>

                  <div className="flex items-center justify-between text-base font-extrabold">
                    <span style={{ color: m.houseA?.color }}>{m.houseA?.name}</span>
                    <span className="font-mono text-xl text-brand-primary">
                      {m.scoreA} - {m.scoreB}
                    </span>
                    <span style={{ color: m.houseB?.color }}>{m.houseB?.name}</span>
                  </div>

                  <div className="pt-2 border-t flex items-center justify-between">
                    <span className="text-[11px] font-bold text-gray-500 uppercase">Status: {m.status}</span>
                    <Link
                      href={`/umpire/score/${m.id}`}
                      className="bg-brand-primary hover:bg-brand-primaryHover text-white px-3 py-1.5 rounded text-xs font-bold shadow flex items-center space-x-1"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>OPEN SCOREBOARD →</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DIRECT-RESULT ATHLETICS & LIFTS */}
      {activeTab === "DIRECT_RESULTS" && (
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200 space-y-6">
          <div>
            <label className="block text-xs font-extrabold text-gray-700 uppercase mb-2">
              Select Direct-Result Event to Enter Performance:
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => handleSelectDirectEvent(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 text-xs font-bold"
            >
              <option value="">-- Choose Athletics / Powerlifting Event --</option>
              {directEventsList.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.sport?.name} — {e.name} ({e.gender}) — Type: {e.resultType}
                </option>
              ))}
            </select>
          </div>

          {/* Direct Performance Form & Ranking Table */}
          {eventDetail && athleteEntries.length > 0 && (
            <form onSubmit={handleSubmitDirectResult} className="space-y-6 border-t pt-4">
              <div className="bg-brand-primaryLight p-4 rounded-xl border border-brand-primary/20 space-y-1">
                <h3 className="font-extrabold text-brand-primary uppercase text-lg">
                  {eventDetail.sport?.name} — {eventDetail.name} ({eventDetail.gender})
                </h3>
                <p className="text-xs text-gray-700 font-semibold">
                  Result Type: <strong className="uppercase">{eventDetail.resultType}</strong> | Ranking Direction:{" "}
                  <strong>{eventDetail.rankingDirection === "LOWER" ? "LOWEST TIME WINS" : "HIGHEST VALUE WINS"}</strong>
                </p>
              </div>

              {/* Athletes Performance Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-brand-secondary text-white font-extrabold uppercase">
                      <th className="p-3">LANE / REF</th>
                      <th className="p-3">ATHLETE NAME</th>
                      <th className="p-3">HOUSE</th>
                      {eventDetail.resultType === "TIME" ? (
                        <th className="p-3">TIME (SECONDS / FORMAT)</th>
                      ) : (
                        <>
                          <th className="p-3">ATTEMPT 1</th>
                          <th className="p-3">ATTEMPT 2</th>
                          <th className="p-3">ATTEMPT 3</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 font-semibold">
                    {athleteEntries.map((entry, idx) => (
                      <tr key={entry.playerId} className="hover:bg-gray-50">
                        <td className="p-3 font-mono">
                          <input
                            type="number"
                            value={entry.lane}
                            onChange={(e) => handleEntryChange(idx, "lane", e.target.value)}
                            className="w-16 border rounded p-1 font-mono text-center"
                          />
                        </td>
                        <td className="p-3 font-bold text-gray-900">
                          {entry.playerName} ({entry.playerCode})
                        </td>
                        <td className="p-3">
                          <span className="font-bold flex items-center space-x-1" style={{ color: entry.houseColor }}>
                            <Shield className="w-3 h-3 fill-current" />
                            <span>{entry.houseName}</span>
                          </span>
                        </td>

                        {eventDetail.resultType === "TIME" ? (
                          <td className="p-3">
                            <input
                              type="number"
                              step="0.01"
                              required
                              placeholder="e.g. 58.20"
                              value={entry.attempt1}
                              onChange={(e) => handleEntryChange(idx, "attempt1", e.target.value)}
                              className="w-32 border border-gray-300 rounded p-1.5 font-mono text-sm font-bold text-brand-primary"
                            />
                          </td>
                        ) : (
                          <>
                            <td className="p-3">
                              <input
                                type="number"
                                step="0.01"
                                placeholder="Attempt 1"
                                value={entry.attempt1}
                                onChange={(e) => handleEntryChange(idx, "attempt1", e.target.value)}
                                className="w-24 border border-gray-300 rounded p-1.5 font-mono text-xs font-bold"
                              />
                            </td>
                            <td className="p-3">
                              <input
                                type="number"
                                step="0.01"
                                placeholder="Attempt 2"
                                value={entry.attempt2}
                                onChange={(e) => handleEntryChange(idx, "attempt2", e.target.value)}
                                className="w-24 border border-gray-300 rounded p-1.5 font-mono text-xs font-bold"
                              />
                            </td>
                            <td className="p-3">
                              <input
                                type="number"
                                step="0.01"
                                placeholder="Attempt 3"
                                value={entry.attempt3}
                                onChange={(e) => handleEntryChange(idx, "attempt3", e.target.value)}
                                className="w-24 border border-gray-300 rounded p-1.5 font-mono text-xs font-bold"
                              />
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-4 border-t flex justify-end">
                <button
                  type="submit"
                  disabled={submittingDirect}
                  className="bg-brand-primary hover:bg-brand-primaryHover text-white font-extrabold px-6 py-2.5 rounded-lg shadow text-xs uppercase flex items-center space-x-2"
                >
                  <Award className="w-4 h-4 text-amber-300" />
                  <span>{submittingDirect ? "CALCULATING & SUBMITTING..." : "SUBMIT OFFICIAL PERFORMANCE & RANKING"}</span>
                </button>
              </div>
            </form>
          )}

          {selectedEventId && athleteEntries.length === 0 && (
            <div className="p-6 text-center text-gray-500 font-bold">
              No athletes registered for this event yet. Ask House Captains to register participants via Sports Registration.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
