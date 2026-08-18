import Link from "next/link";
import { Trophy, Shield, Award, Calendar, BookOpen } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-brand-secondary text-gray-300 border-t-4 border-brand-primary mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Col 1: Platform Creator & Identity */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-brand-primary rounded flex items-center justify-center text-white font-bold text-lg">
              🏆
            </div>
            <div>
              <span className="text-xl font-extrabold text-white tracking-tight">Sports Scores</span>
            </div>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">
            Multi-Institution Live Sports Tournament Management Platform. Designed, developed, and created by{" "}
            <strong className="text-white">Ruhan T.</strong>
          </p>
          <div className="bg-brand-primary/20 text-amber-300 p-2 rounded text-[11px] font-semibold border border-brand-primary/30">
            Currently used for <strong>Amrita Vishwa Vidyapeetham</strong> Inter-House Sports Championship 2026.
          </div>
        </div>

        {/* Col 2: Quick Navigation */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-gray-700 pb-2">
            Quick Navigation
          </h3>
          <ul className="space-y-1.5 text-xs font-medium">
            <li>
              <Link href="/live" className="hover:text-white transition flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 live-dot"></span>
                <span>Live Matches</span>
              </Link>
            </li>
            <li>
              <Link href="/leaderboard" className="hover:text-white transition flex items-center space-x-1.5">
                <Award className="w-3.5 h-3.5 text-brand-primary" />
                <span>House Leaderboard</span>
              </Link>
            </li>
            <li>
              <Link href="/schedule" className="hover:text-white transition flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                <span>Tournament Schedule</span>
              </Link>
            </li>
            <li>
              <Link href="/sports/rules" className="hover:text-white transition flex items-center space-x-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>Rules & Regulations</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Dynamic Houses */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-gray-700 pb-2">
            Participating Houses
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <span className="text-red-400 flex items-center space-x-1">
              <Shield className="w-3 h-3 fill-current" />
              <span>House Red</span>
            </span>
            <span className="text-blue-400 flex items-center space-x-1">
              <Shield className="w-3 h-3 fill-current" />
              <span>House Blue</span>
            </span>
            <span className="text-green-400 flex items-center space-x-1">
              <Shield className="w-3 h-3 fill-current" />
              <span>House Green</span>
            </span>
            <span className="text-amber-400 flex items-center space-x-1">
              <Shield className="w-3 h-3 fill-current" />
              <span>House Yellow</span>
            </span>
          </div>
          <div className="pt-3">
            <Link
              href="/login"
              className="inline-block text-xs font-bold text-brand-primaryLight bg-brand-primary/30 px-3 py-1.5 rounded hover:bg-brand-primary hover:text-white transition"
            >
              Portal Login (Admin / Captain / Umpire)
            </Link>
          </div>
        </div>

        {/* Col 4: Platform Ethos & Creator Credit */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-gray-700 pb-2">
            Platform Identity
          </h3>
          <p className="text-xs text-amber-400 italic font-semibold">
            "Compete • Perform • Excel"
          </p>
          <p className="text-xs text-gray-400 leading-relaxed">
            Sports Scores is an independent multi-institution tournament management system created by Ruhan T. to digitize live scoring, leaderboard tracking, and athletic management.
          </p>
        </div>
      </div>

      <div className="bg-black/40 border-t border-gray-800 py-3 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Sports Scores — Created and Developed by <strong className="text-white">Ruhan T.</strong> All Rights Reserved.
      </div>
    </footer>
  );
}
