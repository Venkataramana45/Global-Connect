import { useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import { Link } from "react-router-dom";

const serverOrigin =
  import.meta.env.VITE_SERVER_ORIGIN || "http://localhost:5000";

export const PublicChat = () => {
  const [username, setUsername] = useState("");
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const socketRef = useRef(null);
  const listEndRef = useRef(null);
  const [Id, setId] = useState("");

  const socket = useMemo(() => io(serverOrigin, { autoConnect: false }), []);

  useEffect(() => {
    socketRef.current = socket;
    socket.connect();

    socket.on("connect", () => {
      setId(socket.id);
      console.log("Connected with ID:", socket.id);
    });
    socket.on("disconnect");
    socket.on("chat:message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off("chat:message");
      socket.off("connect");
      socket.off("disconnect");
      socket.disconnect();
    };
  }, [socket]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function sendMessage(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const payload = { username: username.trim() || "Anon", text: text.trim() };
    socketRef.current?.emit("chat:message", payload);
    setText("");
  }

  const displayName = (username || "").trim() || "Anon";

  return (
    <div className="h-screen w-full bg-slate-900 text-slate-100 flex flex-col">
      <header className="flex items-center justify-between p-3 sm:p-4 border-b border-slate-700 bg-slate-800">
        <Link to="/" className="text-lg sm:text-xl font-semibold text-blue-300 pointer">
          GlobalConnect
        </Link>
        <div className="flex items-center">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your name"
            maxLength={32}
            className="bg-slate-700 border border-slate-600 text-slate-100 px-3 py-2 rounded-md text-sm w-32 sm:w-40 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        <ul className="h-full overflow-y-auto p-3 sm:p-4 space-y-3 flex flex-col">
          {messages.map((m, i) => {
            const sender = (m.username || "").trim() || "Anon";
            let isOwn = false;
            if (!username.trim() || displayName === "Anon") {
              isOwn = m.id === Id;
            } else {
              isOwn = sender === displayName;
            }
            return (
              <li
                key={m.id ?? `${sender}-${m.createdAt ?? ""}-${i}`}
                className={`flex items-end gap-3 ${
                  isOwn ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[75%] break-words px-3 py-2 text-sm flex flex-col ${
                    isOwn
                      ? "bg-blue-600 text-white rounded-lg rounded-bl-none"
                      : "bg-slate-700 text-slate-100 rounded-lg rounded-br-none"
                  }`}
                >
                  {!isOwn && (
                    <span className="text-blue-300 font-semibold text-sm shrink-0">
                      {sender}
                    </span>
                  )}
                  {m.text}
                </div>
              </li>
            );
          })}
          <div ref={listEndRef} />
        </ul>
      </main>

      <form
        className="flex gap-2 p-3 sm:p-4 border-t border-slate-700 bg-slate-800"
        onSubmit={sendMessage}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          maxLength={1000}
          className="flex-1 bg-slate-700 border border-slate-600 text-slate-100 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Send
        </button>
      </form>
    </div>
  );
};
