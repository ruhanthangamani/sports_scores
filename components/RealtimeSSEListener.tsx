"use client";

import { useEffect } from "react";

interface RealtimeSSEListenerProps {
  onMatchUpdate?: (match: any) => void;
  onLeaderboardUpdate?: (leaderboard: any) => void;
  onResultPublished?: (data: any) => void;
}

export default function RealtimeSSEListener({
  onMatchUpdate,
  onLeaderboardUpdate,
  onResultPublished,
}: RealtimeSSEListenerProps) {
  useEffect(() => {
    let eventSource: EventSource | null = null;

    try {
      eventSource = new EventSource("/api/realtime/stream");

      eventSource.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          const { event: eventName, payload } = parsed;

          if (eventName === "MATCH_UPDATED" && onMatchUpdate) {
            onMatchUpdate(payload);
          } else if (eventName === "LEADERBOARD_UPDATED" && onLeaderboardUpdate) {
            onLeaderboardUpdate(payload);
          } else if ((eventName === "RESULT_PUBLISHED" || eventName === "RESULT_CORRECTED") && onResultPublished) {
            onResultPublished(payload);
          }
        } catch (err) {
          console.error("SSE parse error:", err);
        }
      };

      eventSource.onerror = (err) => {
        // SSE reconnect handles automatically by browser
      };
    } catch (e) {
      console.error("Failed to initialize SSE connection:", e);
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [onMatchUpdate, onLeaderboardUpdate, onResultPublished]);

  return null;
}
