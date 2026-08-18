"use client";

import { useEffect, useState } from "react";
import { Newspaper, Flame, Calendar, User } from "lucide-react";

export default function NewsPage() {
  const [news, setNews] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/public/news")
      .then((r) => r.json())
      .then((d) => setNews(d.news || []));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-brand-secondary text-white p-6 rounded-2xl shadow-md border-l-8 border-brand-primary">
        <h1 className="text-3xl font-extrabold uppercase">NEWS & ANNOUNCEMENTS</h1>
        <p className="text-xs text-gray-300">
          Official championship notices, schedule changes, and sports highlights.
        </p>
      </div>

      <div className="space-y-4">
        {news.map((item) => (
          <div
            key={item.id}
            className={`bg-white p-6 rounded-2xl border shadow-sm space-y-2 ${
              item.isUrgent ? "border-l-8 border-amber-500 bg-amber-50/20" : "border-gray-200"
            }`}
          >
            <div className="flex items-center justify-between">
              {item.isUrgent && (
                <span className="bg-amber-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded uppercase flex items-center space-x-1">
                  <Flame className="w-3 h-3" />
                  <span>URGENT NOTICE</span>
                </span>
              )}
              <span className="text-xs text-gray-400 font-semibold">
                {new Date(item.publishedAt).toLocaleDateString()}
              </span>
            </div>

            <h2 className="text-xl font-extrabold text-gray-900">{item.title}</h2>
            <p className="text-sm text-gray-700 leading-relaxed">{item.content}</p>

            <div className="pt-2 text-xs font-semibold text-gray-500 flex items-center space-x-1 border-t border-gray-100">
              <User className="w-3.5 h-3.5" />
              <span>Published by {item.authorName}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
