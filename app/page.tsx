"use client";

import { useState, useRef } from "react";
import {
  RealtimeAgent,
  RealtimeItem,
  RealtimeSession,
} from "@openai/agents/realtime";

import { generateToken } from "./server/token";

const agent = new RealtimeAgent({
  name: "Voice Agent",
  instructions:
    "You are a helpful voice assistant who can assist users with various questions and answers.",
});

export default function Home() {
  const session = useRef<RealtimeSession | null>(null);
  const [isConnected, setIsConnected] = useState(false);
   const [history, setHistory] = useState<RealtimeItem[]>([]);

  async function onConnect() {
    if (isConnected) {
      setIsConnected(false);
      await session.current?.close();
    } else {
      const token = await generateToken();
      // console.log("Generated Token:", token);
     
      setIsConnected(true);
      session.current = new RealtimeSession(agent, {
        model: "gpt-4o-realtime-preview",
      });
      session.current.on("history_updated", (history) => {
        setHistory(history);
      });
      await session.current.connect({
        apiKey: token,
      });
      setIsConnected(true);
      // Implement connection logic here
    }
  }
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Voice Agent Demo</h1>
      <button
        onClick={onConnect}
        className="bg-black text-white p-2 rounded-md hover:bg-gray-800 cursor-pointer"
      >
        {isConnected ? "Disconnect" : "Connect"}
      </button>
      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-4">Conversation History</h2>
        <div className="p-8">
      <ul>
        {history
          .filter((item) => item.type === "message")
          .map((item) => (
            <li key={item.itemId}>
              {item.role}: {JSON.stringify(item.content)}
            </li>
          ))}
      </ul> 
    </div>
      </div>
    </div>
  );
}
