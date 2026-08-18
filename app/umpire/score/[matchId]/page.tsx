"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SportScoringControl from "@/components/SportScoringControl";

export default function UmpireScorePage() {
  const { matchId } = useParams();
  const [match, setMatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (matchId) fetchMatchDetails();
  }, [matchId]);

  const fetchMatchDetails = async () => {
    try {
      const res = await fetch(`/api/public/live?matchId=${matchId}`);
      const data = await res.json();
      setMatch(data.match);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center font-bold">Loading Score Control Panel...</div>;
  if (!match) return <div className="p-8 text-center text-red-600 font-bold">Match Not Found</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <a
          href="/umpire"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-brand-primary hover:underline"
        >
          <span>← BACK TO UMPIRE DASHBOARD</span>
        </a>
      </div>

      <SportScoringControl match={match} onRefresh={fetchMatchDetails} />
    </div>
  );
}
