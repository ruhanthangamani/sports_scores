"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shield, Plus, Edit2, Trash2, Clock, AlertTriangle, Download, UserCheck, Search, Trophy } from "lucide-react";

export default function CaptainDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPlayer, setNewPlayer] = useState({
    name: "",
    playerId: "",
    gender: "MEN",
    position: "",
    jerseyNumber: "",
  });

  useEffect(() => {
    fetchRoster();
  }, []);

  const fetchRoster = async () => {
    try {
      const res = await fetch("/api/captain/players");
      const d = await res.json();
      setData(d);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/captain/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPlayer),
      });

      const d = await res.json();
      if (d.error) {
        alert(d.error);
      } else {
        alert("Master athlete profile created successfully!");
        setShowAddModal(false);
        setNewPlayer({ name: "", playerId: "", gender: "MEN", position: "", jerseyNumber: "" });
        fetchRoster();
      }
    } catch (err) {
      alert("Failed to register athlete");
    }
  };

  const handleDeletePlayer = async (id: string) => {
    if (!confirm("Are you sure you want to remove this athlete from your House Roster?")) return;
    try {
      const res = await fetch(`/api/captain/players?id=${id}`, { method: "DELETE" });
      const d = await res.json();
      if (d.error) alert(d.error);
      else fetchRoster();
    } catch (err) {
      alert("Delete failed");
    }
  };

  const handleExportCSV = () => {
    if (!data?.house) return;
    window.open(`/api/admin/export?type=players&format=csv&houseId=${data.house.id}`, "_blank");
  };

  if (loading) return <div className="p-8 font-bold text-center">Loading Captain Portal...</div>;
  if (!data || !data.house) return <div className="p-8 text-red-600 font-bold">Access Denied or House Not Found</div>;

  const house = data.house;
  const isLocked = data.isLocked;

  const filteredPlayers = (data.players || []).filter((p: any) => {
    const matchesQuery = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.playerId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGender = !selectedGender || p.gender === selectedGender;
    return matchesQuery && matchesGender;
  });

  return (
    <div className="space-y-6">
      {/* House Header Banner */}
      <div
        className="text-white p-6 rounded-2xl shadow-xl border-l-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        style={{ backgroundColor: house.color, borderColor: "#A4123F" }}
      >
        <div>
          <div className="inline-flex items-center space-x-1.5 bg-black/30 px-3 py-1 rounded-full text-xs font-bold uppercase mb-2">
            <Shield className="w-3.5 h-3.5" />
            <span>HOUSE CAPTAIN PORTAL</span>
          </div>
          <h1 className="text-3xl font-extrabold">{house.name} Master Roster</h1>
          <p className="text-xs text-white/80">
            Create master athlete profiles for your house, then register them for sports events.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/captain/registrations"
            className="bg-brand-primary hover:bg-brand-primaryHover text-white px-4 py-2 rounded-lg font-bold text-xs flex items-center space-x-1.5 shadow"
          >
            <Trophy className="w-4 h-4 text-amber-300" />
            <span>SPORTS REGISTRATION PORTAL →</span>
          </Link>
          <button
            onClick={handleExportCSV}
            className="bg-white text-gray-900 hover:bg-gray-100 px-4 py-2 rounded-lg font-bold text-xs flex items-center space-x-1.5 shadow"
          >
            <Download className="w-4 h-4 text-brand-primary" />
            <span>EXPORT CSV</span>
          </button>
        </div>
      </div>

      {/* Lock Notice */}
      {isLocked ? (
        <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-r-xl shadow-sm flex items-center space-x-3 text-red-900 text-xs font-bold">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div>
            <strong>TEAM DETAILS EDITING IS CLOSED:</strong> The official deadline has passed. Roster editing is locked. Contact Main Admin if an extension is required.
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl shadow-sm flex items-center justify-between text-xs font-bold text-amber-950">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>Deadline: {data.deadline ? new Date(data.deadline).toLocaleString() : "Active"}</span>
          </div>
          <span className="bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded text-[10px]">EDITING OPEN</span>
        </div>
      )}

      {/* Roster Controls & Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-1 items-center space-x-3 w-full">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search athlete by Name or Student ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-300 rounded-md pl-9 p-2 text-xs font-semibold"
            />
          </div>

          <select
            value={selectedGender}
            onChange={(e) => setSelectedGender(e.target.value)}
            className="border border-gray-300 rounded-md p-2 text-xs font-semibold"
          >
            <option value="">All Genders</option>
            <option value="MEN">Men</option>
            <option value="WOMEN">Women</option>
          </select>
        </div>

        {!isLocked && (
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-brand-primary hover:bg-brand-primaryHover text-white px-4 py-2 rounded-lg font-bold text-xs flex items-center space-x-1.5 shadow whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>ADD NEW PLAYER</span>
          </button>
        )}
      </div>

      {/* Player Table */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-brand-secondary text-white text-xs uppercase font-extrabold">
              <th className="p-3.5">PLAYER ID</th>
              <th className="p-3.5">NAME</th>
              <th className="p-3.5">GENDER</th>
              <th className="p-3.5">POSITION / CATEGORY</th>
              <th className="p-3.5">JERSEY #</th>
              <th className="p-3.5">STATUS</th>
              <th className="p-3.5 text-right">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-xs font-semibold">
            {filteredPlayers.length > 0 ? (
              filteredPlayers.map((p: any) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="p-3.5 font-mono font-bold text-brand-primary">{p.playerId}</td>
                  <td className="p-3.5 font-bold text-gray-900">{p.name}</td>
                  <td className="p-3.5">{p.gender}</td>
                  <td className="p-3.5 text-gray-600">{p.position || "—"}</td>
                  <td className="p-3.5 font-mono">{p.jerseyNumber || "—"}</td>
                  <td className="p-3.5">
                    <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded">
                      APPROVED
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    {!isLocked && (
                      <button
                        onClick={() => handleDeletePlayer(p.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Remove Player"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="p-8 text-center text-gray-500 font-bold">
                  No athletes found in House Roster.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Master Player Modal (NO Game Name!) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleAddPlayer} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-gray-900 uppercase border-b pb-2">
              CREATE MASTER ATHLETE PROFILE
            </h3>
            <p className="text-xs text-gray-500 font-semibold">
              Athletes are created in your House Roster first. You can register them for specific sports later.
            </p>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={newPlayer.name}
                onChange={(e) => setNewPlayer({ ...newPlayer, name: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
                placeholder="e.g. Aditya Kumar"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Player / Student ID *</label>
              <input
                type="text"
                required
                value={newPlayer.playerId}
                onChange={(e) => setNewPlayer({ ...newPlayer, playerId: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
                placeholder="e.g. P-102"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Gender *</label>
                <select
                  value={newPlayer.gender}
                  onChange={(e) => setNewPlayer({ ...newPlayer, gender: e.target.value })}
                  className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
                >
                  <option value="MEN">Men</option>
                  <option value="WOMEN">Women</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Jersey # (Optional)</label>
                <input
                  type="text"
                  value={newPlayer.jerseyNumber}
                  onChange={(e) => setNewPlayer({ ...newPlayer, jerseyNumber: e.target.value })}
                  className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
                  placeholder="e.g. 10 (or leave blank)"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Position / Specialization (Optional)</label>
              <input
                type="text"
                value={newPlayer.position}
                onChange={(e) => setNewPlayer({ ...newPlayer, position: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
                placeholder="e.g. Forward / Sprinter"
              />
            </div>

            <div className="flex space-x-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-1/2 bg-gray-200 font-bold py-2 rounded text-xs"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="w-1/2 bg-brand-primary text-white font-bold py-2 rounded text-xs shadow"
              >
                CREATE MASTER PROFILE
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
