"use client";

import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, Plus, Minus, CheckCircle, Shield, Clock, AlertTriangle } from "lucide-react";

interface SportScoringControlProps {
  match: any;
  onRefresh: () => void;
}

export default function SportScoringControl({ match, onRefresh }: SportScoringControlProps) {
  const [loading, setLoading] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(match?.timerSeconds || 0);
  const [timerRunning, setTimerRunning] = useState(match?.timerRunning || false);
  const [currentPeriod, setCurrentPeriod] = useState(match?.currentPeriod || "Q1");
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [winnerHouseId, setWinnerHouseId] = useState(match?.winnerHouseId || match?.houseAId || "");
  const [runnerUpHouseId, setRunnerUpHouseId] = useState(match?.runnerUpHouseId || match?.houseBId || "");
  const [thirdHouseId, setThirdHouseId] = useState(match?.thirdHouseId || "");

  const sportName = match?.event?.sport?.name || "BASKETBALL";
  const houseA = match?.houseA;
  const houseB = match?.houseB;

  // Match Timer interval
  useEffect(() => {
    let interval: any = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev: number) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  const handleScoreUpdate = async (houseId: string, value: number, scoreType: string, actionType: "INCREMENT" | "DECREMENT") => {
    setLoading(true);
    try {
      await fetch("/api/umpire/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId: match.id,
          houseId,
          value,
          scoreType,
          actionType,
          currentPeriod,
        }),
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTimerAction = async (action: "START" | "PAUSE" | "RESUME" | "RESET") => {
    if (action === "START" || action === "RESUME") setTimerRunning(true);
    if (action === "PAUSE" || action === "RESET") setTimerRunning(false);
    if (action === "RESET") setTimerSeconds(0);

    try {
      await fetch("/api/umpire/clock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId: match.id,
          action,
          timerSeconds: action === "RESET" ? 0 : timerSeconds,
          currentPeriod,
        }),
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitOfficialResult = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/umpire/submit-result", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tournamentId: match.tournamentId,
          eventId: match.eventId,
          matchId: match.id,
          winnerHouseId,
          runnerUpHouseId,
          thirdHouseId: thirdHouseId || null,
        }),
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        alert("Official result successfully submitted!");
        setShowSubmitModal(false);
        onRefresh();
      }
    } catch (err) {
      alert("Failed to submit result");
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSecs = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(remainingSecs).padStart(2, "0")}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 space-y-6">
      {/* Header Match Controls & Clock */}
      <div className="bg-brand-secondary text-white p-4 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="text-xs text-brand-primaryLight font-bold uppercase tracking-wider">
            UMPIRE MOBILE CONTROL PANEL
          </div>
          <h2 className="text-xl font-bold">
            {match.event?.sport?.name} — {match.event?.name}
          </h2>
          <p className="text-xs text-gray-300">Stage: {match.stage}</p>
        </div>

        {/* Timer Control Bar */}
        <div className="flex items-center space-x-3 bg-black/40 px-4 py-2 rounded-lg border border-gray-700">
          <Clock className="w-5 h-5 text-amber-400" />
          <span className="font-mono text-2xl font-bold tracking-widest">{formatTimer(timerSeconds)}</span>
          <div className="flex items-center space-x-1">
            {!timerRunning ? (
              <button
                onClick={() => handleTimerAction(timerSeconds > 0 ? "RESUME" : "START")}
                className="bg-green-600 hover:bg-green-700 text-white p-2 rounded shadow font-bold text-xs flex items-center space-x-1"
              >
                <Play className="w-4 h-4" />
                <span>START</span>
              </button>
            ) : (
              <button
                onClick={() => handleTimerAction("PAUSE")}
                className="bg-amber-600 hover:bg-amber-700 text-white p-2 rounded shadow font-bold text-xs flex items-center space-x-1"
              >
                <Pause className="w-4 h-4" />
                <span>PAUSE</span>
              </button>
            )}
            <button
              onClick={() => handleTimerAction("RESET")}
              className="bg-gray-700 hover:bg-gray-600 text-gray-200 p-2 rounded shadow"
              title="Reset Clock"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Period / Stage selector */}
      <div className="flex items-center space-x-2 bg-gray-100 p-2 rounded-lg text-xs font-bold">
        <span className="text-gray-600">PERIOD / SET:</span>
        {["Q1", "Q2", "Q3", "Q4", "Set 1", "Set 2", "Set 3", "Half 1", "Half 2", "Extra Time"].map((p) => (
          <button
            key={p}
            onClick={() => setCurrentPeriod(p)}
            className={`px-3 py-1 rounded transition ${
              currentPeriod === p ? "bg-brand-primary text-white shadow" : "bg-white text-gray-700 hover:bg-gray-200"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Large Fast Scoring Buttons Side-by-Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* House A Scoring */}
        <div className="border-2 border-red-200 rounded-xl p-4 bg-red-50/50 space-y-4">
          <div className="flex items-center justify-between border-b border-red-200 pb-2">
            <div className="flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full" style={{ backgroundColor: houseA?.color }}></span>
              <span className="font-extrabold text-lg text-gray-900">{houseA?.name}</span>
            </div>
            <span className="font-mono text-3xl font-extrabold text-brand-primary">{match.scoreA}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleScoreUpdate(houseA.id, 1, "POINT_1", "INCREMENT")}
              disabled={loading}
              className="bg-brand-primary hover:bg-brand-primaryHover text-white py-3 rounded-lg font-extrabold text-xl shadow"
            >
              +1
            </button>
            <button
              onClick={() => handleScoreUpdate(houseA.id, 2, "POINT_2", "INCREMENT")}
              disabled={loading}
              className="bg-brand-primary hover:bg-brand-primaryHover text-white py-3 rounded-lg font-extrabold text-xl shadow"
            >
              +2
            </button>
            <button
              onClick={() => handleScoreUpdate(houseA.id, 3, "POINT_3", "INCREMENT")}
              disabled={loading}
              className="bg-brand-primary hover:bg-brand-primaryHover text-white py-3 rounded-lg font-extrabold text-xl shadow"
            >
              +3
            </button>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => handleScoreUpdate(houseA.id, 1, "CORRECT", "DECREMENT")}
              disabled={loading || match.scoreA === 0}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 rounded-lg text-xs flex items-center justify-center space-x-1"
            >
              <Minus className="w-3.5 h-3.5" />
              <span>CORRECT (-1)</span>
            </button>
          </div>
        </div>

        {/* House B Scoring */}
        <div className="border-2 border-blue-200 rounded-xl p-4 bg-blue-50/50 space-y-4">
          <div className="flex items-center justify-between border-b border-blue-200 pb-2">
            <div className="flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full" style={{ backgroundColor: houseB?.color }}></span>
              <span className="font-extrabold text-lg text-gray-900">{houseB?.name}</span>
            </div>
            <span className="font-mono text-3xl font-extrabold text-brand-primary">{match.scoreB}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleScoreUpdate(houseB.id, 1, "POINT_1", "INCREMENT")}
              disabled={loading}
              className="bg-brand-primary hover:bg-brand-primaryHover text-white py-3 rounded-lg font-extrabold text-xl shadow"
            >
              +1
            </button>
            <button
              onClick={() => handleScoreUpdate(houseB.id, 2, "POINT_2", "INCREMENT")}
              disabled={loading}
              className="bg-brand-primary hover:bg-brand-primaryHover text-white py-3 rounded-lg font-extrabold text-xl shadow"
            >
              +2
            </button>
            <button
              onClick={() => handleScoreUpdate(houseB.id, 3, "POINT_3", "INCREMENT")}
              disabled={loading}
              className="bg-brand-primary hover:bg-brand-primaryHover text-white py-3 rounded-lg font-extrabold text-xl shadow"
            >
              +3
            </button>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => handleScoreUpdate(houseB.id, 1, "CORRECT", "DECREMENT")}
              disabled={loading || match.scoreB === 0}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 rounded-lg text-xs flex items-center justify-center space-x-1"
            >
              <Minus className="w-3.5 h-3.5" />
              <span>CORRECT (-1)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Finish Match & Submit Official Result Button */}
      <div className="pt-4 border-t border-gray-200">
        <button
          onClick={() => {
            setWinnerHouseId(match.scoreA >= match.scoreB ? houseA.id : houseB.id);
            setRunnerUpHouseId(match.scoreA >= match.scoreB ? houseB.id : houseA.id);
            setShowSubmitModal(true);
          }}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-extrabold py-3.5 rounded-xl shadow-md text-base flex items-center justify-center space-x-2 uppercase tracking-wider"
        >
          <CheckCircle className="w-5 h-5" />
          <span>END MATCH & SUBMIT OFFICIAL RESULT</span>
        </button>
      </div>

      {/* Submit Result Modal Dialog */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center space-x-2 text-brand-primary">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-xl font-bold uppercase tracking-tight">Confirm Official Result</h3>
            </div>

            <div className="bg-gray-100 p-4 rounded-lg text-sm space-y-2">
              <div className="font-bold text-gray-800">
                {match.event?.sport?.name} — {match.event?.name} ({match.stage})
              </div>
              <div className="text-2xl font-mono font-extrabold text-center text-brand-primary">
                {houseA?.name} ({match.scoreA}) vs ({match.scoreB}) {houseB?.name}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Winner (Gold - 10 / 6 pts)
                </label>
                <select
                  value={winnerHouseId}
                  onChange={(e) => setWinnerHouseId(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2 text-sm font-semibold"
                >
                  <option value={houseA.id}>{houseA.name}</option>
                  <option value={houseB.id}>{houseB.name}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Runner-Up (Silver - 5 / 4 pts)
                </label>
                <select
                  value={runnerUpHouseId}
                  onChange={(e) => setRunnerUpHouseId(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2 text-sm font-semibold"
                >
                  <option value={houseA.id}>{houseA.name}</option>
                  <option value={houseB.id}>{houseB.name}</option>
                </select>
              </div>
            </div>

            <div className="flex space-x-3 pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="w-1/2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2.5 rounded-lg text-sm"
              >
                CANCEL
              </button>
              <button
                onClick={handleSubmitOfficialResult}
                disabled={loading}
                className="w-1/2 bg-brand-primary hover:bg-brand-primaryHover text-white font-bold py-2.5 rounded-lg text-sm shadow"
              >
                {loading ? "SUBMITTING..." : "CONFIRM OFFICIAL RESULT"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
