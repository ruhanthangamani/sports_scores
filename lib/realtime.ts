type Listener = (data: { event: string; payload: any }) => void;

class RealtimeServer {
  private listeners: Set<Listener> = new Set();

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  broadcast(event: string, payload: any) {
    this.listeners.forEach((listener) => {
      try {
        listener({ event, payload });
      } catch (err) {
        console.error("SSE Broadcast listener error:", err);
      }
    });
  }
}

const globalForRealtime = globalThis as unknown as {
  realtimeServer: RealtimeServer | undefined;
};

export const realtimeServer = globalForRealtime.realtimeServer ?? new RealtimeServer();
if (process.env.NODE_ENV !== "production") globalForRealtime.realtimeServer = realtimeServer;
