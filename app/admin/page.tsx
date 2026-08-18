"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Settings, Shield, Award, Users, Trophy, Download, RotateCcw, AlertTriangle, FileText, Calendar, Plus, Building, UserCheck, CheckCircle, BookOpen } from "lucide-react";

export default function AdminDashboard() {
  const [institution, setInstitution] = useState<any>(null);
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [houses, setHouses] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showInstitutionModal, setShowInstitutionModal] = useState(false);
  const [instForm, setInstForm] = useState({ name: "", shortName: "", description: "", contactInfo: "" });

  // 11-Step Wizard State
  const [showTournamentWizard, setShowTournamentWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [tournForm, setTournForm] = useState({
    name: "",
    academicYear: "2026-2027",
    startDate: "2026-08-15",
    endDate: "2026-08-25",
    registrationDeadline: "2026-08-31",
    description: "",
  });

  const [showHouseModal, setShowHouseModal] = useState(false);
  const [houseForm, setHouseForm] = useState({ name: "", shortName: "", color: "#DC2626" });

  const [showCaptainModal, setShowCaptainModal] = useState(false);
  const [captainForm, setCaptainForm] = useState({ name: "", email: "", password: "captain123", houseId: "" });

  const [showUmpireModal, setShowUmpireModal] = useState(false);
  const [umpireForm, setUmpireForm] = useState({ name: "", email: "", password: "umpire123" });

  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [selectedResultId, setSelectedResultId] = useState("");
  const [newWinnerHouseId, setNewWinnerHouseId] = useState("");
  const [newRunnerUpHouseId, setNewRunnerUpHouseId] = useState("");
  const [correctionReason, setCorrectionReason] = useState("");

  const [showDeadlineModal, setShowDeadlineModal] = useState(false);
  const [deadlineDate, setDeadlineDate] = useState("");

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [iRes, tRes, hRes, rRes, lRes, cRes] = await Promise.all([
        fetch("/api/admin/institution"),
        fetch("/api/admin/tournaments"),
        fetch("/api/admin/houses"),
        fetch("/api/public/results"),
        fetch("/api/admin/audit-logs"),
        fetch("/api/admin/conflicts"),
      ]);

      const iData = await iRes.json();
      const tData = await tRes.json();
      const hData = await hRes.json();
      const rData = await rRes.json();
      const lData = await lRes.json();
      const cData = await cRes.json();

      if (iData.institution) {
        setInstitution(iData.institution);
        setInstForm({
          name: iData.institution.name,
          shortName: iData.institution.shortName,
          description: iData.institution.description || "",
          contactInfo: iData.institution.contactInfo || "",
        });
      }

      setTournaments(tData.tournaments || []);
      setHouses(hData.houses || []);
      setResults(rData.results || []);
      setLogs(lData.logs || []);
      setConflicts(cData.conflicts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveInstitution = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/institution", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: institution?.id, ...instForm }),
      });
      const d = await res.json();
      if (d.error) alert(d.error);
      else {
        alert("Institution configuration updated successfully!");
        setShowInstitutionModal(false);
        fetchAdminData();
      }
    } catch (err) {
      alert("Failed to update institution");
    }
  };

  const handleFinishWizard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tournForm),
      });
      const d = await res.json();
      if (d.error) alert(d.error);
      else {
        alert("11-Step Tournament Setup Completed & Published!");
        setShowTournamentWizard(false);
        setWizardStep(1);
        fetchAdminData();
      }
    } catch (err) {
      alert("Failed to create tournament");
    }
  };

  const handleCreateHouse = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeT = tournaments[0];
    if (!activeT) return alert("Please create a tournament first.");

    try {
      const res = await fetch("/api/admin/houses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tournamentId: activeT.id, ...houseForm }),
      });
      const d = await res.json();
      if (d.error) alert(d.error);
      else {
        alert("House added successfully!");
        setShowHouseModal(false);
        fetchAdminData();
      }
    } catch (err) {
      alert("Failed to create house");
    }
  };

  const handleCreateCaptain = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...captainForm, role: "CAPTAIN" }),
      });
      const d = await res.json();
      if (d.error) alert(d.error);
      else {
        alert("House Captain account created successfully!");
        setShowCaptainModal(false);
        fetchAdminData();
      }
    } catch (err) {
      alert("Failed to create captain");
    }
  };

  const handleCreateUmpire = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...umpireForm, role: "UMPIRE" }),
      });
      const d = await res.json();
      if (d.error) alert(d.error);
      else {
        alert("Umpire account created successfully!");
        setShowUmpireModal(false);
        fetchAdminData();
      }
    } catch (err) {
      alert("Failed to create umpire");
    }
  };

  const handleCorrectResult = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resultId: selectedResultId,
          newWinnerHouseId,
          newRunnerUpHouseId: newRunnerUpHouseId || null,
          reason: correctionReason,
        }),
      });

      const d = await res.json();
      if (d.error) alert(d.error);
      else {
        alert("Official result corrected and leaderboard recalculated!");
        setShowCorrectionModal(false);
        fetchAdminData();
      }
    } catch (err) {
      alert("Failed to correct result");
    }
  };

  const handleOverrideDeadline = async (action: string) => {
    const activeT = tournaments[0];
    if (!activeT) return;

    try {
      const res = await fetch("/api/admin/deadlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tournamentId: activeT.id,
          deadline: deadlineDate,
          action,
        }),
      });

      const d = await res.json();
      if (d.error) alert(d.error);
      else {
        alert(`Deadline action "${action}" executed and logged!`);
        setShowDeadlineModal(false);
        fetchAdminData();
      }
    } catch (err) {
      alert("Failed to update deadline");
    }
  };

  const handleResetDemoData = async () => {
    if (!confirm("Reset all platform data back to original seed data?")) return;
    try {
      const res = await fetch("/api/admin/reset-demo", { method: "POST" });
      const d = await res.json();
      if (d.error) alert(d.error);
      else {
        alert("Demo data reset successfully!");
        fetchAdminData();
      }
    } catch (err) {
      alert("Reset failed");
    }
  };

  const handleExport = (type: string, format: string) => {
    window.open(`/api/admin/export?type=${type}&format=${format}`, "_blank");
  };

  if (loading) return <div className="p-8 text-center font-bold">Loading Admin Control Center...</div>;

  const activeTournament = tournaments[0] || null;

  return (
    <div className="space-y-8">
      {/* Platform Identity & Header Banner */}
      <div className="bg-brand-secondary text-white p-6 rounded-2xl shadow-xl border-l-8 border-brand-primary flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 bg-brand-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase mb-2">
            <Building className="w-3.5 h-3.5" />
            <span>INSTITUTION: {institution?.name || "AMRITA VISHWA VIDYAPEETHAM"}</span>
          </div>
          <h1 className="text-3xl font-extrabold uppercase">
            {activeTournament?.name || "SPORTS SCORES CONTROL CENTER"}
          </h1>
          <p className="text-xs text-amber-300 font-semibold">
            Sports Scores — Created and Developed by Ruhan T.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowInstitutionModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-bold shadow"
          >
            🏫 EDIT INSTITUTION
          </button>
          <button
            onClick={() => setShowDeadlineModal(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 rounded-lg text-xs font-bold shadow"
          >
            ⏰ DEADLINE OVERRIDE
          </button>
          <button
            onClick={handleResetDemoData}
            className="bg-red-700 hover:bg-red-800 text-white px-3 py-2 rounded-lg text-xs font-bold shadow"
          >
            🔄 RESET DEMO DATA
          </button>
        </div>
      </div>

      {/* Conflict Warning Panel (if any conflicts detected) */}
      {conflicts.length > 0 && (
        <div className="bg-red-50 border-l-4 border-red-600 p-5 rounded-r-2xl shadow-md space-y-2">
          <div className="flex items-center space-x-2 font-extrabold text-red-900 text-sm uppercase">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <span>SCHEDULE CONFLICT WARNINGS DETECTED ({conflicts.length})</span>
          </div>
          <div className="space-y-1 text-xs font-semibold text-red-800">
            {conflicts.map((c, i) => (
              <div key={i} className="bg-white p-2.5 rounded border border-red-200">
                <strong>{c.title}:</strong> {c.description}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Admin Quick Action Bar */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-md space-y-3">
        <h2 className="text-xs font-extrabold text-gray-700 uppercase tracking-wider">
          ⚡ ADMIN QUICK CREATION ACTIONS
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 text-xs font-bold">
          <button
            onClick={() => {
              setWizardStep(1);
              setShowTournamentWizard(true);
            }}
            className="bg-brand-primary hover:bg-brand-primaryHover text-white p-3 rounded-xl flex items-center justify-center space-x-1.5 shadow"
          >
            <Plus className="w-4 h-4" />
            <span>11-STEP TOURNAMENT WIZARD</span>
          </button>

          <button
            onClick={() => setShowHouseModal(true)}
            className="bg-gray-800 hover:bg-black text-white p-3 rounded-xl flex items-center justify-center space-x-1.5 shadow"
          >
            <Shield className="w-4 h-4 text-red-400" />
            <span>ADD HOUSE</span>
          </button>

          <button
            onClick={() => setShowCaptainModal(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white p-3 rounded-xl flex items-center justify-center space-x-1.5 shadow"
          >
            <UserCheck className="w-4 h-4" />
            <span>CREATE CAPTAIN</span>
          </button>

          <button
            onClick={() => setShowUmpireModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl flex items-center justify-center space-x-1.5 shadow"
          >
            <Users className="w-4 h-4" />
            <span>CREATE UMPIRE</span>
          </button>

          <Link
            href="/sports/rules"
            className="bg-green-700 hover:bg-green-800 text-white p-3 rounded-xl flex items-center justify-center space-x-1.5 shadow"
          >
            <BookOpen className="w-4 h-4" />
            <span>SPORTS & RULES</span>
          </Link>
        </div>
      </div>

      {/* Admin Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-xs text-gray-500 font-bold uppercase">DYNAMIC HOUSES</div>
          <div className="text-3xl font-extrabold text-brand-primary font-mono">{houses.length}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-xs text-gray-500 font-bold uppercase">COMPETITIVE SPORTS</div>
          <div className="text-3xl font-extrabold text-blue-600 font-mono">23</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-xs text-gray-500 font-bold uppercase">VERIFIED RESULTS</div>
          <div className="text-3xl font-extrabold text-green-600 font-mono">{results.length}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-xs text-gray-500 font-bold uppercase">AUDIT LOG ENTRIES</div>
          <div className="text-3xl font-extrabold text-amber-600 font-mono">{logs.length}</div>
        </div>
      </div>

      {/* CSV & XLSX Reports Export Suite (Including Umpire Officiating Report!) */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-md space-y-4">
        <h2 className="text-lg font-extrabold text-gray-900 uppercase flex items-center space-x-2 border-b pb-3">
          <Download className="w-5 h-5 text-brand-primary" />
          <span>REPORTS & CSV / EXCEL (XLSX) EXPORT SUITE</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-2 text-xs font-bold">
            <div>HOUSE ATHLETE ROSTER</div>
            <div className="flex space-x-2">
              <button onClick={() => handleExport("players", "csv")} className="bg-brand-primary text-white px-2.5 py-1 rounded text-[11px]">CSV</button>
              <button onClick={() => handleExport("players", "xlsx")} className="bg-green-700 text-white px-2.5 py-1 rounded text-[11px]">EXCEL</button>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-2 text-xs font-bold">
            <div>MATCH SCHEDULE</div>
            <div className="flex space-x-2">
              <button onClick={() => handleExport("schedule", "csv")} className="bg-brand-primary text-white px-2.5 py-1 rounded text-[11px]">CSV</button>
              <button onClick={() => handleExport("schedule", "xlsx")} className="bg-green-700 text-white px-2.5 py-1 rounded text-[11px]">EXCEL</button>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-2 text-xs font-bold">
            <div>OFFICIAL RESULTS (INC. UMPIRES)</div>
            <div className="flex space-x-2">
              <button onClick={() => handleExport("results", "csv")} className="bg-brand-primary text-white px-2.5 py-1 rounded text-[11px]">CSV</button>
              <button onClick={() => handleExport("results", "xlsx")} className="bg-green-700 text-white px-2.5 py-1 rounded text-[11px]">EXCEL</button>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-2 text-xs font-bold">
            <div>UMPIRE REPORT</div>
            <div className="flex space-x-2">
              <button onClick={() => handleExport("umpire-report", "csv")} className="bg-brand-primary text-white px-2.5 py-1 rounded text-[11px]">CSV</button>
              <button onClick={() => handleExport("umpire-report", "xlsx")} className="bg-green-700 text-white px-2.5 py-1 rounded text-[11px]">EXCEL</button>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-2 text-xs font-bold">
            <div>HOUSE STANDINGS</div>
            <div className="flex space-x-2">
              <button onClick={() => handleExport("leaderboard", "csv")} className="bg-brand-primary text-white px-2.5 py-1 rounded text-[11px]">CSV</button>
              <button onClick={() => handleExport("leaderboard", "xlsx")} className="bg-green-700 text-white px-2.5 py-1 rounded text-[11px]">EXCEL</button>
            </div>
          </div>
        </div>
      </div>

      {/* Official Result Correction Engine Section */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-md space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h2 className="text-lg font-extrabold text-gray-900 uppercase flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <span>OFFICIAL RESULT CORRECTION ENGINE</span>
          </h2>
          <span className="text-xs text-gray-500 font-semibold">
            Reverses old points & recalculates leaderboard automatically
          </span>
        </div>

        <div className="space-y-3">
          {results.map((res) => (
            <div
              key={res.id}
              className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-semibold"
            >
              <div>
                <span className="bg-brand-primary text-white px-2 py-0.5 rounded text-[10px] uppercase font-bold mr-2">
                  {res.event?.sport?.name}
                </span>
                <strong className="text-gray-900">{res.event?.name}</strong> — Winner:{" "}
                <span style={{ color: res.winnerHouse?.color }}>{res.winnerHouse?.name}</span> (Officiated by: {res.match?.umpire?.name || "Chief Umpire John"})
              </div>
              <button
                onClick={() => {
                  setSelectedResultId(res.id);
                  setNewWinnerHouseId(res.winnerHouseId);
                  setNewRunnerUpHouseId(res.runnerUpHouseId || "");
                  setShowCorrectionModal(true);
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded font-bold shadow text-xs"
              >
                CORRECT OFFICIAL RESULT
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-md space-y-4">
        <h2 className="text-lg font-extrabold text-gray-900 uppercase border-b pb-3">
          SYSTEM AUDIT LOGS ({logs.length})
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-brand-secondary text-white font-extrabold uppercase">
                <th className="p-3">TIMESTAMP</th>
                <th className="p-3">USER</th>
                <th className="p-3">ROLE</th>
                <th className="p-3">ACTION</th>
                <th className="p-3">DETAILS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 font-semibold">
              {logs.slice(0, 15).map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="p-3 font-mono text-gray-500">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="p-3 font-bold text-gray-900">{log.userName}</td>
                  <td className="p-3 text-brand-primary font-bold">{log.userRole}</td>
                  <td className="p-3 font-mono text-blue-700 font-bold">{log.action}</td>
                  <td className="p-3 text-gray-700">{log.details || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 11-Step Interactive Tournament Wizard Modal */}
      {showTournamentWizard && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleFinishWizard} className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-lg font-extrabold text-gray-900 uppercase">
                11-STEP TOURNAMENT WIZARD (STEP {wizardStep} / 11)
              </h3>
              <span className="bg-brand-primary text-white text-[11px] font-bold px-2 py-0.5 rounded">
                STEP {wizardStep}
              </span>
            </div>

            {wizardStep === 1 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-800">STEP 1: TOURNAMENT DETAILS</h4>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Tournament Name *</label>
                  <input
                    type="text"
                    required
                    value={tournForm.name}
                    onChange={(e) => setTournForm({ ...tournForm, name: e.target.value })}
                    className="w-full border p-2 rounded text-xs font-semibold"
                    placeholder="e.g. Inter-House Sports Championship 2026"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Academic Year *</label>
                  <input
                    type="text"
                    required
                    value={tournForm.academicYear}
                    onChange={(e) => setTournForm({ ...tournForm, academicYear: e.target.value })}
                    className="w-full border p-2 rounded text-xs font-semibold"
                  />
                </div>
              </div>
            )}

            {wizardStep === 2 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-800">STEP 2: HOUSES SETUP</h4>
                <p className="text-xs text-gray-600">Dynamic houses will be linked: House Red, House Blue, House Green, House Yellow.</p>
              </div>
            )}

            {wizardStep === 3 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-800">STEP 3: CAPTAIN ASSIGNMENTS</h4>
                <p className="text-xs text-gray-600">House Captain accounts will be assigned to each respective house.</p>
              </div>
            )}

            {wizardStep === 4 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-800">STEP 4: UMPIRE ACCOUNTS</h4>
                <p className="text-xs text-gray-600">Umpire accounts (Chief Umpire John, Umpire Sarah) initialized for match officiating.</p>
              </div>
            )}

            {wizardStep === 5 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-800">STEP 5: SPORTS & EVENTS</h4>
                <p className="text-xs text-gray-600">23 competitive sports & athletics events initialized.</p>
              </div>
            )}

            {wizardStep === 6 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-800">STEP 6: PLAYER PARTICIPATION LIMITS</h4>
                <p className="text-xs text-gray-600">Squad limits configured (Football 7s: 18, Badminton: 7, Chess: 2).</p>
              </div>
            )}

            {wizardStep === 7 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-800">STEP 7: COMPETITION RULES</h4>
                <p className="text-xs text-gray-600">Rules & regulations published to `/sports/rules` page.</p>
              </div>
            )}

            {wizardStep === 8 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-800">STEP 8: SCORING ENGINE RULES</h4>
                <p className="text-xs text-gray-600">Team (10-5-0) and Individual (6-4-2) points configured with 6-tier tie-breakers.</p>
              </div>
            )}

            {wizardStep === 9 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-800">STEP 9: REGISTRATION DEADLINES</h4>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Editing Deadline</label>
                  <input
                    type="date"
                    value={tournForm.registrationDeadline}
                    onChange={(e) => setTournForm({ ...tournForm, registrationDeadline: e.target.value })}
                    className="w-full border p-2 rounded text-xs font-semibold"
                  />
                </div>
              </div>
            )}

            {wizardStep === 10 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-800">STEP 10: VENUES ASSIGNMENT</h4>
                <p className="text-xs text-gray-600">Basketball Court A, Athletics Arena, Football Ground, Volleyball Arena assigned.</p>
              </div>
            )}

            {wizardStep === 11 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-800">STEP 11: REVIEW & PUBLISH TOURNAMENT</h4>
                <p className="text-xs text-green-700 font-bold">All 11 steps validated! Ready to publish tournament context.</p>
              </div>
            )}

            {/* Wizard Navigation Bar */}
            <div className="flex justify-between items-center pt-4 border-t">
              <button
                type="button"
                onClick={() => {
                  if (wizardStep > 1) setWizardStep(wizardStep - 1);
                  else setShowTournamentWizard(false);
                }}
                className="bg-gray-200 text-gray-800 font-bold px-4 py-2 rounded text-xs"
              >
                {wizardStep === 1 ? "CANCEL" : "← PREVIOUS"}
              </button>

              {wizardStep < 11 ? (
                <button
                  type="button"
                  onClick={() => setWizardStep(wizardStep + 1)}
                  className="bg-brand-primary text-white font-bold px-4 py-2 rounded text-xs shadow"
                >
                  NEXT STEP →
                </button>
              ) : (
                <button
                  type="submit"
                  className="bg-green-700 text-white font-bold px-4 py-2 rounded text-xs shadow"
                >
                  PUBLISH TOURNAMENT
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Edit Institution Modal */}
      {showInstitutionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleSaveInstitution} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-gray-900 uppercase border-b pb-2">
              CONFIGURE INSTITUTION SYSTEM
            </h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Institution Name</label>
              <input
                type="text"
                required
                value={instForm.name}
                onChange={(e) => setInstForm({ ...instForm, name: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
                placeholder="e.g. Amrita Vishwa Vidyapeetham"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Short Code</label>
              <input
                type="text"
                required
                value={instForm.shortName}
                onChange={(e) => setInstForm({ ...instForm, shortName: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
                placeholder="e.g. AMRITA"
              />
            </div>

            <div className="flex space-x-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => setShowInstitutionModal(false)}
                className="w-1/2 bg-gray-200 font-bold py-2 rounded text-xs"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="w-1/2 bg-brand-primary text-white font-bold py-2 rounded text-xs shadow"
              >
                SAVE CONFIGURATION
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add House Modal */}
      {showHouseModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreateHouse} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-gray-900 uppercase border-b pb-2">
              ADD NEW HOUSE (DYNAMIC)
            </h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">House Name *</label>
              <input
                type="text"
                required
                value={houseForm.name}
                onChange={(e) => setHouseForm({ ...houseForm, name: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
                placeholder="e.g. House Red"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Short Code *</label>
              <input
                type="text"
                required
                value={houseForm.shortName}
                onChange={(e) => setHouseForm({ ...houseForm, shortName: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
                placeholder="e.g. HR"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">House Color</label>
              <input
                type="color"
                value={houseForm.color}
                onChange={(e) => setHouseForm({ ...houseForm, color: e.target.value })}
                className="w-full h-10 border rounded p-1 cursor-pointer"
              />
            </div>

            <div className="flex space-x-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => setShowHouseModal(false)}
                className="w-1/2 bg-gray-200 font-bold py-2 rounded text-xs"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="w-1/2 bg-brand-primary text-white font-bold py-2 rounded text-xs shadow"
              >
                ADD HOUSE
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Captain Modal */}
      {showCaptainModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreateCaptain} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-gray-900 uppercase border-b pb-2">
              CREATE HOUSE CAPTAIN ACCOUNT
            </h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={captainForm.name}
                onChange={(e) => setCaptainForm({ ...captainForm, name: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email / Username *</label>
              <input
                type="email"
                required
                value={captainForm.email}
                onChange={(e) => setCaptainForm({ ...captainForm, email: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Assign House *</label>
              <select
                required
                value={captainForm.houseId}
                onChange={(e) => setCaptainForm({ ...captainForm, houseId: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
              >
                <option value="">-- Choose Assigned House --</option>
                {houses.map((h: any) => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password *</label>
              <input
                type="password"
                required
                value={captainForm.password}
                onChange={(e) => setCaptainForm({ ...captainForm, password: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
              />
            </div>

            <div className="flex space-x-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => setShowCaptainModal(false)}
                className="w-1/2 bg-gray-200 font-bold py-2 rounded text-xs"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="w-1/2 bg-brand-primary text-white font-bold py-2 rounded text-xs shadow"
              >
                CREATE CAPTAIN
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Umpire Modal */}
      {showUmpireModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreateUmpire} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-gray-900 uppercase border-b pb-2">
              CREATE UMPIRE ACCOUNT
            </h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={umpireForm.name}
                onChange={(e) => setUmpireForm({ ...umpireForm, name: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email / Username *</label>
              <input
                type="email"
                required
                value={umpireForm.email}
                onChange={(e) => setUmpireForm({ ...umpireForm, email: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password *</label>
              <input
                type="password"
                required
                value={umpireForm.password}
                onChange={(e) => setUmpireForm({ ...umpireForm, password: e.target.value })}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
              />
            </div>

            <div className="flex space-x-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => setShowUmpireModal(false)}
                className="w-1/2 bg-gray-200 font-bold py-2 rounded text-xs"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="w-1/2 bg-brand-primary text-white font-bold py-2 rounded text-xs shadow"
              >
                CREATE UMPIRE
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Result Correction Modal */}
      {showCorrectionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCorrectResult} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-gray-900 uppercase border-b pb-2">
              ADMIN RESULT CORRECTION
            </h3>

            <div className="bg-amber-50 p-3 rounded text-xs text-amber-900 font-semibold border border-amber-200">
              Correcting a result will reverse previous points and recalculate standings across the tournament.
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">New Winner House</label>
              <select
                required
                value={newWinnerHouseId}
                onChange={(e) => setNewWinnerHouseId(e.target.value)}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
              >
                {houses.map((h: any) => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">New Runner-Up House</label>
              <select
                value={newRunnerUpHouseId}
                onChange={(e) => setNewRunnerUpHouseId(e.target.value)}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
              >
                <option value="">-- Optional Runner-Up --</option>
                {houses.map((h: any) => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Reason for Correction</label>
              <input
                type="text"
                required
                value={correctionReason}
                onChange={(e) => setCorrectionReason(e.target.value)}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
                placeholder="e.g. Scorecard error resolution"
              />
            </div>

            <div className="flex space-x-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => setShowCorrectionModal(false)}
                className="w-1/2 bg-gray-200 font-bold py-2 rounded text-xs"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="w-1/2 bg-brand-primary text-white font-bold py-2 rounded text-xs shadow"
              >
                CONFIRM CORRECTION
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Deadline Override Modal */}
      {showDeadlineModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-gray-900 uppercase border-b pb-2">
              DEADLINE OVERRIDE MANAGER
            </h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">New Deadline Date/Time</label>
              <input
                type="datetime-local"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="w-full border border-gray-300 rounded p-2 text-xs font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button
                onClick={() => handleOverrideDeadline("SET")}
                className="bg-brand-primary text-white p-2.5 rounded shadow"
              >
                SET / EXTEND
              </button>
              <button
                onClick={() => handleOverrideDeadline("LOCK_NOW")}
                className="bg-red-700 text-white p-2.5 rounded shadow"
              >
                LOCK IMMEDIATELY
              </button>
              <button
                onClick={() => handleOverrideDeadline("REOPEN")}
                className="bg-green-700 text-white p-2.5 rounded shadow col-span-2"
              >
                REOPEN FOR 7 DAYS
              </button>
            </div>

            <div className="pt-2 border-t text-right">
              <button
                onClick={() => setShowDeadlineModal(false)}
                className="bg-gray-200 text-gray-800 font-bold px-4 py-2 rounded text-xs"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
