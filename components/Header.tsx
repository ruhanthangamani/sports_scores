"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Trophy, Radio, Calendar, Award, Users, Shield, LogIn, LogOut, Menu, X, FileText, Newspaper, History, Settings, BookOpen, Building } from "lucide-react";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [selectedInstId, setSelectedInstId] = useState("");
  const [selectedTournId, setSelectedTournId] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetchUser();
    fetchContexts();
  }, [pathname]);

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setUser(data.user);
    } catch (err) {
      setUser(null);
    }
  };

  const fetchContexts = async () => {
    try {
      const [iRes, tRes] = await Promise.all([
        fetch("/api/admin/institution"),
        fetch("/api/admin/tournaments"),
      ]);
      const iData = await iRes.json();
      const tData = await tRes.json();

      if (iData.institution) {
        setInstitutions([iData.institution]);
        setSelectedInstId(iData.institution.id);
      }

      const tList = tData.tournaments || [];
      setTournaments(tList);
      if (tList.length > 0) {
        setSelectedTournId(tList[0].id);
      }
    } catch (err) {
      // Fallback
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
  };

  const navLinks = [
    { href: "/", label: "HOME", icon: Trophy },
    { href: "/live", label: "LIVE", icon: Radio, highlight: true },
    { href: "/leaderboard", label: "LEADERBOARD", icon: Award },
    { href: "/schedule", label: "SCHEDULE", icon: Calendar },
    { href: "/results", label: "RESULTS", icon: FileText },
    { href: "/sports", label: "SPORTS", icon: Trophy },
    { href: "/sports/rules", label: "RULES", icon: BookOpen },
    { href: "/houses", label: "HOUSES", icon: Shield },
    { href: "/players", label: "PLAYERS", icon: Users },
    { href: "/news", label: "NEWS", icon: Newspaper },
    { href: "/archive", label: "ARCHIVE", icon: History },
  ];

  const activeInstName = institutions.find((i) => i.id === selectedInstId)?.name || "Amrita Vishwa Vidyapeetham";
  const activeTournName = tournaments.find((t) => t.id === selectedTournId)?.name || "Inter-House Sports Championship 2026";

  return (
    <header className="sticky top-0 z-50 bg-brand-secondary text-white shadow-md border-b-4 border-brand-primary">
      {/* Top Identity & Context Switcher Bar */}
      <div className="bg-brand-primary text-white text-xs py-1.5 px-4 font-semibold flex flex-col sm:flex-row items-center justify-between gap-2 uppercase tracking-wider">
        <div className="flex items-center space-x-2">
          <span className="bg-black/30 px-2 py-0.5 rounded text-[10px] font-bold text-amber-300">
            SPORTS SCORES
          </span>
          <span className="font-extrabold text-white">Created by Ruhan T.</span>
        </div>

        {/* Institution & Tournament Context Selectors */}
        <div className="flex items-center space-x-3 text-[11px]">
          <div className="flex items-center space-x-1">
            <Building className="w-3 h-3 text-amber-300" />
            <span className="text-gray-200">INSTITUTION:</span>
            <select
              value={selectedInstId}
              onChange={(e) => setSelectedInstId(e.target.value)}
              className="bg-black/40 text-white font-bold px-2 py-0.5 rounded border border-white/20 text-[10px] cursor-pointer"
            >
              <option value={selectedInstId}>{activeInstName}</option>
            </select>
          </div>

          <div className="hidden md:flex items-center space-x-1">
            <Trophy className="w-3 h-3 text-amber-300" />
            <span className="text-gray-200">TOURNAMENT:</span>
            <select
              value={selectedTournId}
              onChange={(e) => setSelectedTournId(e.target.value)}
              className="bg-black/40 text-white font-bold px-2 py-0.5 rounded border border-white/20 text-[10px] cursor-pointer"
            >
              {tournaments.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          {user && (
            <span className="text-amber-300 font-bold hidden lg:inline">
              {user.name} ({user.role})
            </span>
          )}
        </div>
      </div>

      {/* Main Navigation Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        {/* Brand / Platform Identity */}
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 bg-brand-primary rounded-lg flex items-center justify-center text-white shadow font-bold text-xl group-hover:bg-brand-primaryHover transition">
            🏆
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white group-hover:text-brand-primaryLight transition">
              Sports Scores
            </h1>
            <p className="text-[10px] text-amber-400 uppercase tracking-widest font-bold">
              Created by Ruhan T. • Currently used for {activeInstName}
            </p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-1 font-semibold text-sm">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-2.5 py-1.5 rounded-md flex items-center space-x-1.5 transition text-xs ${
                  isActive
                    ? "bg-brand-primary text-white shadow font-bold"
                    : link.highlight
                    ? "bg-red-700/40 text-red-200 hover:bg-brand-primary hover:text-white"
                    : "text-gray-200 hover:bg-gray-700 hover:text-white"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${link.highlight ? "text-red-400 live-dot" : ""}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Portal CTAs */}
        <div className="hidden sm:flex items-center space-x-3">
          {user ? (
            <div className="flex items-center space-x-2">
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="bg-brand-primary hover:bg-brand-primaryHover text-white px-3 py-1.5 rounded-md text-xs font-bold flex items-center space-x-1 shadow"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>ADMIN HUB</span>
                </Link>
              )}
              {user.role === "CAPTAIN" && (
                <Link
                  href="/captain"
                  className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-md text-xs font-bold flex items-center space-x-1 shadow"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>CAPTAIN PORTAL</span>
                </Link>
              )}
              {user.role === "UMPIRE" && (
                <Link
                  href="/umpire"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-xs font-bold flex items-center space-x-1 shadow"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>UMPIRE PORTAL</span>
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center space-x-1"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="bg-brand-primary hover:bg-brand-primaryHover text-white px-4 py-1.5 rounded-md text-xs font-bold flex items-center space-x-1.5 shadow transition"
            >
              <LogIn className="w-4 h-4" />
              <span>OFFICIAL LOGIN</span>
            </Link>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex lg:hidden items-center space-x-2">
          {user && (
            <Link
              href={user.role === "ADMIN" ? "/admin" : user.role === "CAPTAIN" ? "/captain" : "/umpire"}
              className="bg-brand-primary text-white text-xs font-bold px-2 py-1 rounded"
            >
              DASHBOARD
            </Link>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-gray-300 hover:text-white p-1 rounded-md focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-brand-secondary border-t border-gray-700 px-4 py-3 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2 rounded-md font-semibold text-sm ${
                  isActive ? "bg-brand-primary text-white" : "text-gray-200 hover:bg-gray-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
          <div className="pt-2 border-t border-gray-700">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full text-left font-bold text-red-300 px-3 py-2 flex items-center space-x-2 text-sm"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout ({user.name})</span>
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full bg-brand-primary text-white font-bold px-3 py-2 rounded-md flex items-center justify-center space-x-2 text-sm"
              >
                <LogIn className="w-4 h-4" />
                <span>OFFICIAL LOGIN</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
