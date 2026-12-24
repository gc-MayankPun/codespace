import express from "express";
import morgan from "morgan";
import { sendEmail } from "./email.js";
import channel from "./mq.js";

const app = express();
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.send("Hello from Notification Service!");
});

app.get("/_status/healthz", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/_status/healthz", (req, res) => {
  res.status(200).json({ status: "ready" });
});

channel.consume("auth_notification_queue", async (msg) => {
  if (msg !== null) {
    const messageContent = msg.content.toString();
    console.log("Recieved message from queue:", messageContent);

    try {
      const { userId, timestamp, email } = JSON.parse(messageContent);
      const subject = "New Login Notification";
      const text = `A new login was detected for your account at ${timestamp}. If this was not you, please secure your account immediately.`;
      const html = `A new login was detected for your account at <strong>${timestamp}</strong>. If this was not you, please secure your account immediately.`;

      await sendEmail(email, subject, text, html);
      channel.ack(msg);
    } catch (err) {
      console.error("Error processing message:", err);
    }
  } else {
    console.log("Received null message");
  }
});

export default app;
