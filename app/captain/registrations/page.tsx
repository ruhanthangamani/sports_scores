"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shield, Plus, CheckCircle, AlertTriangle, BookOpen, UserPlus, Users, Trash2 } from "lucide-react";

export default function CaptainRegistrationsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const res = await fetch("/api/captain/events");
      const d = await res.json();
      setData(d);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !selectedPlayerId) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/captain/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: selectedEvent.eventId,
          playerId: selectedPlayerId,
        }),
      });

      const d = await res.json();
      if (d.error) {
        alert(d.error);
      } else {
        alert("Athlete successfully registered for event!");
        setSelectedEvent(null);
        setSelectedPlayerId("");
        fetchRegistrations();
      }
    } catch (err) {
      alert("Failed to register athlete");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveRegistration = async (eventId: string, playerId: string) => {
    if (!confirm("Are you sure you want to remove this athlete from this event?")) return;

    try {
      const res = await fetch(`/api/captain/events?eventId=${eventId}&playerId=${playerId}`, { method: "DELETE" });
      const d = await res.json();
      if (d.error) alert(d.error);
      else fetchRegistrations();
    } catch (err) {
      alert("Removal failed");
    }
  };

  if (loading) return <div className="p-8 font-bold text-center">Loading Event Registrations...</div>;
  if (!data || !data.house) return <div className="p-8 text-red-600 font-bold">Access Denied</div>;

  const house = data.house;
  const events = data.events || [];
  const roster = data.roster || [];
  const isLocked = data.isLocked;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div
        className="text-white p-6 rounded-2xl shadow-xl border-l-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        style={{ backgroundColor: house.color, borderColor: "#A4123F" }}
      >
        <div>
          <div className="inline-flex items-center space-x-1.5 bg-black/30 px-3 py-1 rounded-full text-xs font-bold uppercase mb-2">
            <Shield className="w-3.5 h-3.5" />
            <span>MY HOUSE → SPORTS REGISTRATION</span>
          </div>
          <h1 className="text-3xl font-extrabold">{house.name} Event Registrations</h1>
          <p className="text-xs text-white/80">
            Register your house athletes to configured tournament events while obeying squad limits.
          </p>
        </div>

        <Link
          href="/captain"
          className="bg-white text-gray-900 hover:bg-gray-100 px-4 py-2 rounded-lg font-bold text-xs flex items-center space-x-1.5 shadow"
        >
          <span>← BACK TO MASTER HOUSE ROSTER</span>
        </Link>
      </div>

      {/* Lock Notice */}
      {isLocked && (
        <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-r-xl shadow-sm text-red-900 text-xs font-bold flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>EVENT REGISTRATION IS CLOSED: Team editing deadline has passed.</span>
        </div>
      )}

      {/* Event Registration Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((evt: any) => (
          <div key={evt.eventId} className="bg-white rounded-2xl shadow-md border border-gray-200 p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="bg-brand-primary text-white text-[10px] font-extrabold px-2 py-0.5 rounded uppercase">
                  {evt.sportName}
                </span>
                <span className="text-xs font-extrabold text-gray-800">{evt.eventName} ({evt.gender})</span>
              </div>

              {/* Squad Limit Count Meter */}
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-1">
                <div className="flex justify-between items-center text-xs font-extrabold">
                  <span className="text-gray-600">SQUAD LIMIT:</span>
                  <span className="font-mono text-base text-brand-primary">
                    {evt.registeredCount} / {evt.maxSquadLimit}
                  </span>
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${evt.isFull ? "bg-red-600" : "bg-brand-primary"}`}
                    style={{ width: `${Math.min(100, (evt.registeredCount / evt.maxSquadLimit) * 100)}%` }}
                  ></div>
                </div>
                <div className="text-[11px] text-gray-500 font-semibold flex justify-between pt-1">
                  <span>Starting: {evt.startingPlayers}</span>
                  <span className={evt.isFull ? "text-red-600 font-extrabold" : "text-green-700 font-bold"}>
                    {evt.isFull ? "SQUAD FULL" : `${evt.remainingSlots} Slots Left`}
                  </span>
                </div>
              </div>

              {/* Registered Players List */}
              <div className="space-y-1 pt-1">
                <div className="text-[11px] font-bold text-gray-500 uppercase">Registered Athletes:</div>
                {evt.registeredPlayers.length > 0 ? (
                  <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                    {evt.registeredPlayers.map((p: any) => (
                      <div key={p.id} className="bg-gray-100 p-2 rounded text-xs font-semibold flex justify-between items-center">
                        <span>{p.name} ({p.playerId})</span>
                        {!isLocked && (
                          <button
                            onClick={() => handleRemoveRegistration(evt.eventId, p.id)}
                            className="text-red-600 hover:text-red-800"
                            title="Remove Athlete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-gray-400 italic">No athletes registered yet.</div>
                )}
              </div>
            </div>

            {/* Card Action Bar */}
            <div className="pt-3 border-t border-gray-100 flex items-center space-x-2">
              <button
                onClick={() => setSelectedEvent(evt)}
                disabled={isLocked || evt.isFull}
                className={`w-full text-white text-xs font-bold py-2 rounded-lg shadow flex items-center justify-center space-x-1 ${
                  evt.isFull || isLocked ? "bg-gray-400 cursor-not-allowed" : "bg-brand-primary hover:bg-brand-primaryHover"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{evt.isFull ? "SQUAD FULL" : "REGISTER PLAYER"}</span>
              </button>
              <Link
                href="/sports/rules"
                className="bg-gray-100 text-gray-800 hover:bg-gray-200 p-2 rounded-lg text-xs font-bold"
                title="View Rules"
              >
                <BookOpen className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Register Player Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleRegisterPlayer} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-gray-900 uppercase border-b pb-2">
              REGISTER ATHLETE TO {selectedEvent.sportName} ({selectedEvent.gender})
            </h3>

            <div className="bg-brand-primaryLight p-3 rounded-lg text-xs font-semibold text-brand-primary border border-brand-primary/20">
              Select an athlete from your Master House Roster. Only {selectedEvent.gender} athletes are eligible.
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Select Athlete from Roster</label>
              <select
                required
                value={selectedPlayerId}
                onChange={(e) => setSelectedPlayerId(e.target.value)}
                className="w-full border border-gray-300 rounded p-2.5 text-xs font-semibold"
              >
                <option value="">-- Choose Athlete --</option>
                {roster
                  .filter((p: any) => selectedEvent.gender === "MIXED" || p.gender === selectedEvent.gender)
                  .map((p: any) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.playerId}) — Jersey #{p.jerseyNumber || "-"}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex space-x-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="w-1/2 bg-gray-200 font-bold py-2 rounded text-xs"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="w-1/2 bg-brand-primary text-white font-bold py-2 rounded text-xs shadow"
              >
                {submitting ? "REGISTERING..." : "CONFIRM REGISTRATION"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
