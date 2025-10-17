"use client";

import type {
  RealtimeChannel,
  RealtimePostgresInsertPayload,
  User,
} from "@supabase/supabase-js";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabaseClient";

interface Message {
  id: number;
  created_at: string;
  user_id: string;
  content: string;
  role: "user" | "assistant";
}

const MainPage: React.FC = () => {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isChatStarted, setIsChatStarted] = useState(false);

  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);

  // ✅ Keep session synced & protect the route
  useEffect(() => {
    async function getSessionAndUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      setUser(user ?? null);
    }

    getSessionAndUser();

    // ✅ Listen for login/logout changes
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
        } else {
          setUser(null);
          router.push("/login");
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [router]);

  // ✅ Fetch messages + realtime
  useEffect(() => {
    let mounted = true;

    async function fetchMessages() {
      const { data, error } = await supabase
        .from<"messages", Message>("messages")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) {
        console.error("❌ Error fetching messages:", error.message);
      } else if (mounted) {
        setMessages(data ?? []);
        requestAnimationFrame(() => {
          messagesContainerRef.current?.scrollTo({
            top: messagesContainerRef.current.scrollHeight,
            behavior: "auto",
          });
        });
      }
    }

    fetchMessages();

    // realtime
    (async () => {
      const channel = supabase.channel("realtime-messages");
      channel.on<RealtimePostgresInsertPayload<Message>>(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const newMsg: Message = payload.new as unknown as Message;
          setMessages((prev) => [...prev, newMsg]);
        }
      );
      try {
        const result = await channel.subscribe();
        console.log("📡 Realtime subscribed:", result);
        channelRef.current = channel;
      } catch (err) {
        console.error("❌ Realtime subscribe error:", err);
      }
    })();

    return () => {
      mounted = false;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, []);

  // ✅ Scroll to bottom
  useEffect(() => {
    messagesContainerRef.current?.scrollTo({
      top: messagesContainerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  // ✅ Textarea logic
  const handleTextareaInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
    setMessage(el.value);
  };

  // ✅ Send message
  const handleSend = async () => {
    if (!message.trim()) return;

    // 1️⃣ Get the current logged-in user
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();

    if (!currentUser) {
      alert("Please login first!");
      router.push("/login");
      return;
    }

    // 2️⃣ Insert the user's message into Supabase
    const { error: insertError } = await supabase.from("messages").insert([
      {
        user_id: currentUser.id,
        content: message,
        role: "user" as const,
      },
    ]);

    if (insertError) {
      console.error("❌ Message send failed:", insertError.message);
      return;
    }

    // clear textarea
    setMessage("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    // 3️⃣ Call your /api/chat route for AI reply
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: currentUser.id,
          content: message,
        }),
      });

      if (!response.ok) {
        console.error("❌ Chat API call failed:", response.statusText);
        return;
      }

      const data = await response.json();
      console.log("✅ AI Response:", data.response);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error during AI call";
      console.error("❌ Chat API error:", errorMessage);
    }
  };

  // ✅ Logout
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("❌ Logout error:", error.message);
      return;
    }
    setUser(null);
    router.push("/login");
  };

  return (
    <>
      <Image
        src="/Logo.png"
        alt="Logo"
        width={40}
        height={40}
        className="absolute top-5 left-8 opacity-100 transition-opacity"
      />
      {/* Logo and title */}
      <div className="absolute top-4 left-8 flex items-center gap-3">
        <Image
          src="/Logo.png"
          alt="Logo"
          width={40}
          height={40}
          className="opacity-80 hover:opacity-100 transition-opacity"
        />
        <span className="text-2xl font-semibold text-[#7957ff] font-[Nunito_Sans] tracking-tight">
          Frosty<span className="text-[#7957ff]">Chat</span>
        </span>
      </div>

      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#e3d8ff] via-[#f5f0ff] to-[#fff]">
        <div className="w-full min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#DDCDF9] to-[#FFF] relative p-4">
          {/* Login/Logout toggle */}
          <div className="absolute top-3 right-12">
            {!user ? (
              <Link
                href="/login"
                className="flex px-4 py-2 gap-2 items-center text-[#130261] text-lg rounded-[12px] border border-[#D6C8FF] bg-[#F5F0FF]"
              >
                Login
              </Link>
            ) : (
              <button
                onClick={handleLogout}
                className="flex px-4 py-2 gap-2 items-center text-[#7957ff] font-[Nunito_Sans] tracking-tight font-bold text-lg rounded-[12px] border border-[#D6C8FF] bg-[#F5F0FF]"
              >
                Logout
              </button>
            )}
          </div>

          {messages.length === 0 && !isChatStarted ? (
            <div className="flex flex-col items-center justify-center text-center gap-6">
              <Image
                src="/Logo.png"
                alt="FrostyChat Logo"
                width={90}
                height={90}
                className="rounded-2xl shadow-lg transition-all duration-300"
              />
              <h1 className="text-5xl text-[#7957ff] font-[Nunito_Sans] tracking-tight font-bold">
                Welcome to Frosty Chat
              </h1>
              <p className="text-lg text-[#7957ff] font-[Nunito_Sans] max-w-[500px]">
                Your AI assistant is ready to chat. Ask anything to get started!
              </p>
              <button
                onClick={() => setIsChatStarted(true)}
                className="mt-6 px-6 py-3 rounded-xl bg-gradient-to-r from-[#D6C8FF] to-[#BFA9FF]  text-[#5e36fe] font-[Nunito_Sans] font-bold shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
              >
                Start Chat
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center w-full max-w-[900px] h-[85vh] mt-8">
              {/* Chat area: takes almost the entire height */}
              <div
                ref={messagesContainerRef}
                className="flex flex-col w-full flex-1 overflow-y-auto p-4 rounded-[15px] shadow-inner gap-2 bg-gradient-to-br from-[#FFFFFF] to-[#E3D8FF]"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`w-fit p-3 rounded-xl break-words whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "self-end bg-[#D6C8FF] text-[#130261] max-w-[70%]"
                        : "self-start bg-[#E9DFFF] text-[#333] max-w-[70%]"
                    }`}
                  >
                    {msg.content}
                  </div>
                ))}
              </div>

              {/* Input area — slightly below the chat */}
              <div className="flex w-full items-start gap-2 mt-4">
                <textarea
                  ref={textareaRef}
                  value={message}
                  onInput={handleTextareaInput}
                  onChange={() => {}}
                  rows={1}
                  className="flex w-full min-h-[48px] max-h-[150px] p-4 rounded-l-[12px] bg-gradient-to-br from-[#E3D8FF] to-[#FFF] placeholder-[#7957ff] font-semibold text-[#7957ff] font-[Nunito_Sans] focus:outline-none resize-none overflow-auto shadow-sm"
                  placeholder="Ask Anything You Need"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                />

                <button
                  onClick={handleSend}
                  className="h-[calc(100%)] min-h-[48px] px-6 flex items-center justify-center rounded-r-[12px] bg-gradient-to-br  from-[#d2c1fe] to-[#e8e0fd] font-semibold text-[#7957ff] font-[Nunito_Sans] hover:from-[#c7b0fd] hover:to-[#e0d3fe] transition-all duration-300 shadow-md"
                >
                  Send
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MainPage;
