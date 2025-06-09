import { getMistralChatCompletionStreamGenerator } from "~/services/mistral/mistral-handler";

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const message = url.searchParams.get("message");
  const language = url.searchParams.get("language") || "english";
  const messagesHistoryRaw = url.searchParams.get("messagesHistory");
  const messagesHistory: { type: string; text: string }[] = messagesHistoryRaw
    ? JSON.parse(messagesHistoryRaw)
    : [];

  if (!message) {
    return new Response("Message parameter is required", { status: 400 });
  }

  try {
    const streamGenerator = getMistralChatCompletionStreamGenerator(
      message,
      request,
      language,
      messagesHistory,
    );

    const readableStream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const chunkText of streamGenerator) {
            const data = `data: ${JSON.stringify({ content: chunkText })}\n\n`;
            controller.enqueue(encoder.encode(data));
          }
          const doneData = `data: ${JSON.stringify({ done: true })}\n\n`;
          controller.enqueue(encoder.encode(doneData));
        } catch (error) {
          console.error("Error during stream generation:", error);
          const errorData = `data: ${JSON.stringify({ error: "Streaming failed on server" })}\n\n`;
          controller.enqueue(encoder.encode(errorData));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*", // Optional: Adjust for your CORS policy
      },
    });
  } catch (error) {
    console.error("Failed to initialize streaming route:", error);
    // Ensure a Response is returned even in outer catch for loader
    return new Response("Failed to start streaming process", { status: 500 });
  }
}
