import { realtimeServer } from "@/lib/realtime";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection event
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ event: "CONNECTED", payload: { timestamp: Date.now() } })}\n\n`)
      );

      const unsubscribe = realtimeServer.subscribe(({ event, payload }) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ event, payload })}\n\n`));
        } catch (err) {
          // Stream closed
        }
      });

      req.signal.addEventListener("abort", () => {
        unsubscribe();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
