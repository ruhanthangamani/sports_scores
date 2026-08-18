"use client";

import { useEffect, useState } from "react";
import { Calendar, Filter, MapPin, Radio, Clock } from "lucide-react";

export default function SchedulePage() {
  const [matches, setMatches] = useState<any[]>([]);
  const [sports, setSports] = useState<any[]>([]);
  const [houses, setHouses] = useState<any[]>([]);
  const [venues, setVenues] = useState<any[]>([]);
  const [selectedSport, setSelectedSport] = useState("");
  const [selectedHouse, setSelectedHouse] = useState("");
  const [selectedVenue, setSelectedVenue] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedule();
  }, [selectedSport, selectedHouse, selectedVenue]);

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedSport) params.set("sportId", selectedSport);
      if (selectedHouse) params.set("houseId", selectedHouse);
      if (selectedVenue) params.set("venueId", selectedVenue);

      const res = await fetch(`/api/public/schedule?${params.toString()}`);
      const data = await res.json();
      setMatches(data.matches || []);
      setSports(data.sports || []);
      setHouses(data.houses || []);
      setVenues(data.venues || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-brand-secondary text-white p-6 rounded-2xl shadow-md border-l-8 border-brand-primary">
        <h1 className="text-3xl font-extrabold uppercase">TOURNAMENT MATCH SCHEDULE</h1>
        <p className="text-xs text-gray-300">
          Filter upcoming, live, and completed matches by Sport, House, or Venue.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Sport</label>
          <select
            value={selectedSport}
            onChange={(e) => setSelectedSport(e.target.value)}
            className="w-full border border-gray-300 rounded-md p-2 text-xs font-semibold"
          >
            <option value="">All Sports</option>
            {sports.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">House</label>
          <select
            value={selectedHouse}
            onChange={(e) => setSelectedHouse(e.target.value)}
            className="w-full border border-gray-300 rounded-md p-2 text-xs font-semibold"
          >
            <option value="">All Houses</option>
            {houses.map((h) => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Venue</label>
          <select
            value={selectedVenue}
            onChange={(e) => setSelectedVenue(e.target.value)}
            className="w-full border border-gray-300 rounded-md p-2 text-xs font-semibold"
          >
            <option value="">All Venues</option>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Schedule Items List */}
      <div className="space-y-3">
        {matches.length > 0 ? (
          matches.map((match) => (
            <div
              key={match.id}
              className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:shadow-md transition"
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2 text-xs font-bold">
                  <span className="bg-brand-primary text-white px-2 py-0.5 rounded uppercase">
                    {match.event?.sport?.name}
                  </span>
                  <span className="text-gray-700">{match.event?.name}</span>
                  <span className="text-gray-400">({match.stage})</span>
                </div>
                <div className="text-lg font-extrabold text-gray-900 flex items-center space-x-2">
                  <span style={{ color: match.houseA?.color }}>{match.houseA?.name}</span>
                  <span className="text-xs text-gray-400 font-sans">VS</span>
                  <span style={{ color: match.houseB?.color }}>{match.houseB?.name}</span>
                </div>
              </div>

              <div className="flex flex-col sm:items-end text-xs text-gray-500 font-semibold space-y-1">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-brand-primary" />
                  <span>{match.date || "2026-08-18"} @ {match.time || "10:00 AM"}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  <span>{match.venue?.name || "Main Sports Complex"}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white p-8 rounded-xl text-center border border-gray-200 text-gray-500 font-bold">
            No matches found matching criteria.
          </div>
        )}
      </div>
    </div>
  );
}
