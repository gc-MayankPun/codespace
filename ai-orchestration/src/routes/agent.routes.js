import { Router } from "express";
import agent from "../agents/code.agent.js";

const agentRouter = Router();

agentRouter.post("/invoke", async (req, res) => {
  try {
    const { message, projectId } = req.body;

    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    // Stream tool activity to the frontend.
    const writer = (text) => {
      if (!res.writableEnded) {
        res.write(`data: ${text}\n\n`);
      }
    };

    const response = await agent.stream(
      {
        messages: [
          {
            role: "user",
            content: message,
          },
        ],
      },
      {
        context: {
          projectId,
          writer,
        },
        streamMode: "values",
      },
    );

    let lastState = null;

    // Keep the latest graph state.
    for await (const state of response) {
      lastState = state;
    }

    // Find the final AI message without tool calls.
    const messages = lastState?.messages ?? [];

    const finalMessage = [...messages]
      .reverse()
      .find(
        (msg) =>
          msg._getType?.() === "ai" &&
          (!msg.tool_calls || msg.tool_calls.length === 0),
      );

    if (finalMessage) {
      const content = finalMessage.content;

      const finalText =
        typeof content === "string"
          ? content
          : Array.isArray(content)
            ? content
                .filter((block) => block.type === "text")
                .map((block) => block.text)
                .join("\n")
            : String(content ?? "");

      if (finalText && !res.writableEnded) {
        res.write(`data: ${finalText}\n\n`);
      }
    }

    res.end();
  } catch (err) {
    console.error("Error invoking agent:", err);

    if (res.headersSent) {
      res.end();
    } else {
      res.status(500).json({
        error: "Failed to invoke agent",
      });
    }
  }
});

export default agentRouter;
