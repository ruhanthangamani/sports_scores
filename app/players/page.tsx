"use client";

import { useEffect, useState } from "react";
import { Users, Search, Filter, Shield } from "lucide-react";

export default function PublicPlayersPage() {
  const [players, setPlayers] = useState<any[]>([]);
  const [houses, setHouses] = useState<any[]>([]);
  const [sports, setSports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHouse, setSelectedHouse] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const [selectedSport, setSelectedSport] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pRes, hRes, sRes] = await Promise.all([
        fetch("/api/public/players"),
        fetch("/api/public/houses"),
        fetch("/api/public/sports"),
      ]);

      const pData = await pRes.json();
      const hData = await hRes.json();
      const sData = await sRes.json();

      setPlayers(pData.players || []);
      setHouses(hData.houses || []);
      setSports(sData.sports || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredPlayers = players.filter((p) => {
    const matchesSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.playerId.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesHouse = !selectedHouse || p.houseId === selectedHouse;
    const matchesGender = !selectedGender || p.gender === selectedGender;
    const matchesSport =
      !selectedSport ||
      p.registrations?.some((r: any) => r.event?.sportId === selectedSport || r.event?.sport?.name === selectedSport);

    return matchesSearch && matchesHouse && matchesGender && matchesSport;
  });

  if (loading) return <div className="p-8 text-center font-bold">Loading Athlete Roster...</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-brand-secondary text-white p-6 rounded-2xl shadow-md border-l-8 border-brand-primary">
        <div className="inline-flex items-center space-x-1.5 bg-brand-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase mb-2">
          <Users className="w-3.5 h-3.5" />
          <span>OFFICIAL PARTICIPANT DIRECTORY</span>
        </div>
        <h1 className="text-3xl font-extrabold uppercase">CHAMPIONSHIP ATHLETES</h1>
        <p className="text-xs text-gray-300">
          Search and view all registered house athletes and their sport entries.
        </p>
      </div>

      {/* Filter & Search Controls */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by Name or Player ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border border-gray-300 rounded-md pl-9 p-2 text-xs font-semibold"
          />
        </div>

        <select
          value={selectedHouse}
          onChange={(e) => setSelectedHouse(e.target.value)}
          className="border border-gray-300 rounded-md p-2 text-xs font-semibold"
        >
          <option value="">All Houses</option>
          {houses.map((h) => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>

        <select
          value={selectedGender}
          onChange={(e) => setSelectedGender(e.target.value)}
          className="border border-gray-300 rounded-md p-2 text-xs font-semibold"
        >
          <option value="">All Genders</option>
          <option value="MEN">Men</option>
          <option value="WOMEN">Women</option>
        </select>

        <select
          value={selectedSport}
          onChange={(e) => setSelectedSport(e.target.value)}
          className="border border-gray-300 rounded-md p-2 text-xs font-semibold"
        >
          <option value="">All Sports</option>
          {sports.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-brand-secondary text-white font-extrabold uppercase">
              <th className="p-3.5">PLAYER ID</th>
              <th className="p-3.5">NAME</th>
              <th className="p-3.5">HOUSE</th>
              <th className="p-3.5">GENDER</th>
              <th className="p-3.5">JERSEY #</th>
              <th className="p-3.5">POSITION / SPECIALIZATION</th>
              <th className="p-3.5">REGISTERED SPORTS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 font-semibold">
            {filteredPlayers.length > 0 ? (
              filteredPlayers.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="p-3.5 font-mono font-bold text-brand-primary">{p.playerId}</td>
                  <td className="p-3.5 font-bold text-gray-900">{p.name}</td>
                  <td className="p-3.5">
                    <span className="font-bold flex items-center space-x-1" style={{ color: p.house?.color }}>
                      <Shield className="w-3 h-3 fill-current" />
                      <span>{p.house?.name}</span>
                    </span>
                  </td>
                  <td className="p-3.5">{p.gender}</td>
                  <td className="p-3.5 font-mono">{p.jerseyNumber || "—"}</td>
                  <td className="p-3.5 text-gray-600">{p.position || "—"}</td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1">
                      {p.registrations?.length > 0 ? (
                        p.registrations.map((r: any) => (
                          <span
                            key={r.id}
                            className="bg-brand-primaryLight text-brand-primary text-[10px] font-bold px-2 py-0.5 rounded border border-brand-primary/20"
                          >
                            {r.event?.sport?.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-400 italic text-[11px]">House Roster</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="p-8 text-center text-gray-500 font-bold">
                  No players found matching current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
