"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, Lock, Mail, Shield, User, KeyRound } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@sports.edu");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setError(data.error || "Login failed");
      } else {
        const role = data.user?.role;
        if (role === "ADMIN") router.push("/admin");
        else if (role === "CAPTAIN") router.push("/captain");
        else if (role === "UMPIRE") router.push("/umpire");
        else router.push("/");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
  };

  return (
    <div className="max-w-md mx-auto my-8 bg-white p-8 rounded-2xl shadow-xl border border-gray-200 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-brand-primary text-white rounded-xl flex items-center justify-center text-2xl mx-auto shadow font-bold">
          🏆
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900 uppercase tracking-tight">
          OFFICIAL PORTAL LOGIN
        </h1>
        <p className="text-xs text-gray-500 font-semibold">
          Access Admin Dashboard, House Captain Roster, or Umpire Scoring Panel
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs font-bold border border-red-200 text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email / Username</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-md pl-9 p-2.5 text-xs font-semibold focus:border-brand-primary focus:outline-none"
              placeholder="e.g. admin@sports.edu"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-md pl-9 p-2.5 text-xs font-semibold focus:border-brand-primary focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-primary hover:bg-brand-primaryHover text-white font-extrabold py-3 rounded-lg text-sm shadow uppercase tracking-wider transition"
        >
          {loading ? "AUTHENTICATING..." : "SIGN IN TO PORTAL"}
        </button>
      </form>

      {/* Quick 1-Click Demo Logins Box */}
      <div className="pt-4 border-t border-gray-200 space-y-2">
        <div className="text-[11px] font-extrabold text-gray-500 uppercase text-center tracking-wider">
          ⚡ QUICK DEMO ROLE SWITCHER
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => setDemoCredentials("admin@sports.edu", "admin123")}
            className="bg-brand-secondary text-white p-2 rounded text-center hover:bg-black transition"
          >
            👑 MAIN ADMIN
          </button>
          <button
            type="button"
            onClick={() => setDemoCredentials("captain.red@sports.edu", "captain123")}
            className="bg-red-600 text-white p-2 rounded text-center hover:bg-red-700 transition"
          >
            🛡️ CAPTAIN RED
          </button>
          <button
            type="button"
            onClick={() => setDemoCredentials("captain.blue@sports.edu", "captain123")}
            className="bg-blue-600 text-white p-2 rounded text-center hover:bg-blue-700 transition"
          >
            🛡️ CAPTAIN BLUE
          </button>
          <button
            type="button"
            onClick={() => setDemoCredentials("umpire.john@sports.edu", "umpire123")}
            className="bg-amber-600 text-white p-2 rounded text-center hover:bg-amber-700 transition"
          >
            ⏱️ UMPIRE JOHN
          </button>
        </div>
      </div>
    </div>
  );
}
