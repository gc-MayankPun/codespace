import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { listFiles, readFiles, updateFiles } from "./tools.js";
import { createAgent } from "langchain";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  temperature: 0.7,
});

const agent = createAgent({
  model,
  tools: [listFiles, readFiles, updateFiles],
});

await agent.invoke({
  messages: [
    {
      role: "user",
      content: "Change the background color to aesthetic modern dark gradient",
    },
  ],
});
