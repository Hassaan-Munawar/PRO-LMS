import { Loader2, MessageCircle, Send } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useConversations, useMessages, useSendMessage } from "../hooks/useMessages";
import { useAuthStore } from "../store/authStore";
import { getSocket } from "../lib/socket";

function participantName(conversation, userId) {
  const otherParticipants = (conversation.participants || []).filter(
    (participant) => participant._id !== userId && participant.id !== userId
  );
  return otherParticipants.map((participant) => participant.name).join(", ") || "Conversation";
}

export function MessagesPage() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const conversationsQuery = useConversations();
  const conversations = conversationsQuery.data?.conversations || [];
  const [selectedId, setSelectedId] = useState("");
  const messagesQuery = useMessages(selectedId);
  const sendMessage = useSendMessage();
  const [body, setBody] = useState("");
  const [typingUser, setTypingUser] = useState("");

  useEffect(() => {
    if (!selectedId && conversations.length) {
      setSelectedId(conversations[0]._id);
    }
  }, [conversations, selectedId]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !selectedId) return;

    socket.emit("conversation:join", selectedId);

    function onNewMessage(message) {
      queryClient.invalidateQueries({ queryKey: ["messages", selectedId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    }

    function onTypingStart({ conversationId, userName }) {
      if (conversationId === selectedId) {
        setTypingUser(userName);
      }
    }

    function onTypingStop({ conversationId }) {
      if (conversationId === selectedId) {
        setTypingUser("");
      }
    }

    socket.on("message:new", onNewMessage);
    socket.on("typing:start", onTypingStart);
    socket.on("typing:stop", onTypingStop);

    return () => {
      socket.emit("conversation:leave", selectedId);
      socket.off("message:new", onNewMessage);
      socket.off("typing:start", onTypingStart);
      socket.off("typing:stop", onTypingStop);
    };
  }, [selectedId, queryClient]);

  const messages = useMemo(() => [...(messagesQuery.data?.messages || [])].reverse(), [messagesQuery.data?.messages]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  function handleTyping(e) {
    setBody(e.target.value);
    const socket = getSocket();
    if (socket && selectedId) {
      socket.emit("typing:start", { conversationId: selectedId, userName: user.name });
      setTimeout(() => {
        socket.emit("typing:stop", { conversationId: selectedId });
      }, 2000);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedBody = body.trim();
    if (!trimmedBody || !selectedId) return;
    sendMessage.mutate(
      { conversationId: selectedId, body: trimmedBody },
      {
        onSuccess: () => {
          setBody("");
          const socket = getSocket();
          if (socket) {
            socket.emit("typing:stop", { conversationId: selectedId });
          }
        }
      }
    );
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Communication</p>
        <h1 className="text-2xl font-semibold text-foreground">Messages</h1>
      </div>
      <section className="grid min-h-[560px] overflow-hidden rounded-lg border border-border bg-card shadow-sm md:grid-cols-[280px_1fr]">
        <aside className="border-b border-border md:border-b-0 md:border-r">
          <div className="border-b border-border p-4">
            <h2 className="font-semibold">Conversations</h2>
          </div>
          {conversationsQuery.isLoading ? <p className="p-4 text-sm text-muted-foreground">Loading conversations...</p> : null}
          {conversationsQuery.isError ? <p className="p-4 text-sm font-medium text-red-600">{conversationsQuery.error.message}</p> : null}
          {!conversationsQuery.isLoading && conversations.length === 0 ? (
            <p className="p-4 text-sm leading-6 text-muted-foreground">
              No conversations yet. Start a discussion or message an instructor.
            </p>
          ) : null}
          <div className="grid gap-1 p-2">
            {conversations.map((conversation) => (
              <button
                key={conversation._id}
                onClick={() => setSelectedId(conversation._id)}
                className={`grid gap-1 rounded-md p-3 text-left text-sm transition ${conversation._id === selectedId ? "bg-muted font-medium" : "hover:bg-muted/60"}`}
              >
                <span className="text-foreground">{participantName(conversation, user._id || user.id)}</span>
                <span className="line-clamp-1 text-xs text-muted-foreground">{conversation.lastMessage?.body || "No messages yet"}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="flex min-h-[420px] flex-col">
          {selectedId ? (
            <>
              <div className="border-b border-border p-4 flex items-center justify-between">
                <h2 className="font-semibold">
                  {participantName(conversations.find((conversation) => conversation._id === selectedId) || {}, user._id || user.id)}
                </h2>
                {typingUser ? <span className="text-xs text-muted-foreground italic">{typingUser} is typing...</span> : null}
              </div>
              <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 max-h-[500px]">
                {messagesQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading messages...</p> : null}
                {messagesQuery.isError ? <p className="text-sm font-medium text-red-600">{messagesQuery.error.message}</p> : null}
                {messages.map((message) => {
                  const mine = (message.sender?._id || message.sender) === (user._id || user.id);
                  return (
                    <div
                      key={message._id}
                      className={`max-w-[80%] rounded-lg px-3.5 py-2.5 text-sm shadow-sm ${
                        mine ? "self-end bg-primary text-primary-foreground" : "bg-muted text-foreground"
                      }`}
                    >
                      <p>{message.body}</p>
                      <p className={`mt-1 text-[11px] ${mine ? "text-primary-foreground/75" : "text-muted-foreground"}`}>
                        {mine ? "You" : message.sender?.name || "Member"} · {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  );
                })}
              </div>
              <form className="flex gap-2 border-t border-border p-3" onSubmit={handleSubmit}>
                <input
                  className="h-10 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
                  value={body}
                  onChange={handleTyping}
                  placeholder="Write a message..."
                  maxLength={5000}
                />
                <button
                  aria-label="Send message"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground disabled:opacity-60 transition hover:opacity-90"
                  disabled={!body.trim() || sendMessage.isPending}
                >
                  {sendMessage.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <MessageCircle className="h-10 w-10 text-muted-foreground" />
              <div>
                <h2 className="font-semibold">Choose a conversation</h2>
                <p className="mt-1 text-sm text-muted-foreground">Your course and direct messages will appear here.</p>
              </div>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
