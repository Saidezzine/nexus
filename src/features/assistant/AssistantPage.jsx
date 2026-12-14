import { useState } from "react";
import { useJourney } from "../../app/providers/JourneyProvider.jsx";
import { answerQuestion } from "./services/assistantService.js";

const QUICK = ["Do I have time for coffee?", "How many minutes do I have?", "Where is my platform?", "Where are the toilets?", "Nearest elevator?"];

export default function AssistantPage() {
  const ctx = useJourney();
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi, I'm the NEXUS Assistant. Ask me about your journey and available time." },
  ]);
  const [input, setInput] = useState("");

  const ask = (text) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { from: "me", text }, { from: "bot", text: answerQuestion(text, ctx) }]);
    setInput("");
  };

  return (
    <div className="chat">
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.from}`}>{m.text}</div>
        ))}
      </div>
      <div className="quick">
        {QUICK.map((q) => (
          <button key={q} className="chip" onClick={() => ask(q)}>{q}</button>
        ))}
      </div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask NEXUS…" aria-label="Message" />
        <button className="btn small" type="submit">Send</button>
      </form>
    </div>
  );
}
