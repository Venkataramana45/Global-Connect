import { useEffect, useState, useRef, useMemo } from "react";
import { io } from "socket.io-client";
import { Link } from "react-router-dom";

const serverOrigin =
  import.meta.env.VITE_SERVER_ORIGIN || "http://localhost:5000";

export const RandomChat = () => {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(false);
  const listEndRef = useRef();

  const socket = useMemo(() => io(serverOrigin, { autoConnect: false }), []);

  useEffect(() => {
    socket.connect();
    socket.emit("stranger:find");

    socket.on("stranger:found", () => {
      setConnected(true);
      setMessages([]);
    });

    socket.on("stranger:message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("stranger:left", () => {
      setConnected(false);
      alert("Stranger disconnected.");
      socket.emit("stranger:find");
    });

    return () => {
      socket.off();
      socket.disconnect();
    };
  }, []);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    socket.emit("stranger:message", { text });
    setText("");
  };

  const nextStranger = () => {
    socket.emit("stranger:next");
    setConnected(false);
    setMessages([]);
    window.location.reload();
  };

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="h-screen w-full bg-slate-900 text-slate-100 flex flex-col">
      <header className="flex items-center justify-between p-3 sm:p-4 border-b border-slate-700 bg-slate-800">
        <div>
          <Link to="/" className="text-lg sm:text-xl font-semibold text-blue-300 pointer">
            GlobalConnect
          </Link>
          <p className="text-sm font-semibold text-white/70 flex items-center gap-2">
            <span
              className={`rounded-full w-2 h-2 ${
                connected ? "bg-green-400" : "bg-red-400"
              }`}
            ></span>
            Status: {connected ? "Connected" : "Searching..."}
          </p>
        </div>
        <button
          className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 transition-colors"
          onClick={nextStranger}
        >
          Next
        </button>
      </header>

      <main className="flex-1 overflow-hidden">
        <ul className="h-full overflow-y-auto p-3 sm:p-4 space-y-3 flex flex-col">
          {messages.map((m, i) => {
            let isOwn = m.id === socket.id;
            return (
              <li
                key={m.id}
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
                      Anon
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
