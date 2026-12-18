import { Loader2, MessageCircle, Plus, Search, Send, Wifi, WifiOff, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  useContacts,
  useConversations,
  useCreateConversation,
  useMessages,
  useSendMessage
} from "../hooks/useMessages";
import { useAuthStore } from "../store/authStore";
import { getSocket, reconnectSocket, useOnlineUsers, useSocketStatus } from "../lib/socket";

function otherParticipants(conversation, userId) {
  return (conversation.participants || []).filter(
    (participant) => (participant._id || participant.id || participant) !== userId
  );
}

function participantName(conversation, userId) {
  const others = otherParticipants(conversation, userId);
  return others.map((participant) => participant.name).join(", ") || "Conversation";
}

function isAnyParticipantOnline(conversation, userId, onlineUsers) {
  return otherParticipants(conversation, userId).some((participant) =>
    onlineUsers.has(String(participant._id || participant.id || participant))
  );
}

function SocketStatusBadge({ status }) {
  if (status === "connected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
        <Wifi className="h-3.5 w-3.5" />
        Live
      </span>
    );
  }

  if (status === "connecting") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Connecting...
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={reconnectSocket}
      title="Socket disconnected. Click to retry real-time connection."
      className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
    >
      <WifiOff className="h-3.5 w-3.5" />
      Standard mode
    </button>
  );
}

export function MessagesPage() {
  const user = useAuthStore((state) => state.user);
  const currentUserId = String(user?._id || user?.id || "");
  const [searchParams] = useSearchParams();
  const requestedConversationId = searchParams.get("conversationId") || "";
  const queryClient = useQueryClient();
  const socketStatus = useSocketStatus();
  const onlineUsers = useOnlineUsers();
  const conversationsQuery = useConversations();
  const conversations = conversationsQuery.data?.conversations || [];
  const [selectedId, setSelectedId] = useState(requestedConversationId);
  const messagesQuery = useMessages(selectedId);
  const sendMessage = useSendMessage();
  const createConversation = useCreateConversation();
  const [body, setBody] = useState("");
  const [typingUser, setTypingUser] = useState("");
  const canStartChat = user?.role === "student" || user?.role === "admin";
  const [showNewChat, setShowNewChat] = useState(false);
  const [contactSearch, setContactSearch] = useState("");
  const contactsQuery = useContacts(contactSearch, showNewChat && canStartChat);
  const typingTimeoutRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!selectedId && conversations.length) {
      setSelectedId(conversations[0]._id);
    }
  }, [conversations, selectedId]);

  useEffect(() => {
    setTypingUser("");
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    const socket = getSocket();
    if (!socket || !selectedId) return;

    const joinRoom = () => {
      socket.emit("conversation:join", selectedId);
    };

    joinRoom();

    function onNewMessage(message) {
      const msgConvId = String(message?.conversation?._id || message?.conversation || "");
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      if (!msgConvId || msgConvId === String(selectedId)) {
        queryClient.invalidateQueries({ queryKey: ["messages", selectedId] });
      }
    }

    function onTypingStart({ conversationId, userName, userId }) {
      if (String(conversationId) === String(selectedId) && String(userId) !== currentUserId) {
        setTypingUser(userName || "Someone");
      }
    }

    function onTypingStop({ conversationId, userId }) {
      if (String(conversationId) === String(selectedId) && String(userId) !== currentUserId) {
        setTypingUser("");
      }
    }

    socket.on("connect", joinRoom);
    socket.on("message:new", onNewMessage);
    socket.on("typing:start", onTypingStart);
    socket.on("typing:stop", onTypingStop);

    return () => {
      socket.emit("conversation:leave", selectedId);
      socket.off("connect", joinRoom);
      socket.off("message:new", onNewMessage);
      socket.off("typing:start", onTypingStart);
      socket.off("typing:stop", onTypingStop);
    };
  }, [selectedId, queryClient, currentUserId]);

  const messages = useMemo(
    () => [...(messagesQuery.data?.messages || [])].reverse(),
    [messagesQuery.data?.messages]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selectedId]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  function stopTypingEmission() {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    const socket = getSocket();
    if (socket && selectedId) {
      socket.emit("typing:stop", { conversationId: selectedId });
    }
  }

  function handleTyping(e) {
    setBody(e.target.value);
    const socket = getSocket();
    if (socket && selectedId) {
      socket.emit("typing:start", { conversationId: selectedId, userName: user.name });
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit("typing:stop", { conversationId: selectedId });
        typingTimeoutRef.current = null;
      }, 2000);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedBody = body.trim();
    if (!trimmedBody || !selectedId) return;
    stopTypingEmission();
    sendMessage.mutate(
      { conversationId: selectedId, body: trimmedBody },
      {
        onSuccess: () => {
          setBody("");
        }
      }
    );
  }

  function handleStartConversation(contactId) {
    createConversation.mutate(
      { participantIds: [contactId], type: "direct" },
      {
        onSuccess(conversation) {
          setSelectedId(conversation._id);
          setShowNewChat(false);
          setContactSearch("");
        }
      }
    );
  }

  const selectedConversation = conversations.find((conversation) => conversation._id === selectedId) || {};
  const selectedOnline = selectedId && isAnyParticipantOnline(selectedConversation, currentUserId, onlineUsers);

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-primary">Communication</p>
          <h1 className="text-2xl font-semibold text-foreground">Messages</h1>
        </div>
        <div className="flex items-center gap-2">
          <SocketStatusBadge status={socketStatus} />
          {canStartChat ? (
            <button
              type="button"
              onClick={() => setShowNewChat(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              New Chat
            </button>
          ) : null}
        </div>
      </div>

      {showNewChat && canStartChat ? (
        <section className="rounded-lg border border-border bg-card p-4 shadow-sm grid gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-sm">
                {user.role === "student" ? "Message an Instructor" : "Start a new conversation"}
              </h2>
              {user.role === "student" ? (
                <p className="text-xs text-muted-foreground">
                  Choose an instructor from a course you are enrolled in.
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setShowNewChat(false)}
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Close new chat dialog"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <label className="relative block">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={contactSearch}
              onChange={(e) => setContactSearch(e.target.value)}
              placeholder={user.role === "student" ? "Search your course instructors..." : "Search people by name or email..."}
              className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none ring-ring focus:ring-2"
            />
          </label>
          {contactsQuery.isLoading ? <p className="text-xs text-muted-foreground">Loading contacts...</p> : null}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 max-h-60 overflow-y-auto">
            {(contactsQuery.data || []).map((contact) => {
              const contactOnline = onlineUsers.has(String(contact._id || contact.id));
              return (
                <button
                  key={contact._id}
                  type="button"
                  disabled={createConversation.isPending}
                  onClick={() => handleStartConversation(contact._id)}
                  className="flex items-center justify-between gap-2 rounded-md border border-border bg-background p-2.5 text-left hover:bg-muted transition disabled:opacity-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${contactOnline ? "bg-emerald-500" : "bg-slate-400"}`}
                        title={contactOnline ? "Online" : "Offline"}
                      />
                      <span className="truncate text-sm font-medium text-foreground">{contact.name}</span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {contact.courses?.length ? contact.courses.join(" · ") : contact.email}
                    </p>
                  </div>
                  <span className="shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-primary">
                    {contact.role}
                  </span>
                </button>
              );
            })}
            {!contactsQuery.isLoading && (contactsQuery.data || []).length === 0 ? (
              <p className="text-xs text-muted-foreground col-span-full">
                {user.role === "student"
                  ? "No instructors available. Enroll in a course to message its instructor."
                  : "No matching contacts found."}
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="grid min-h-[560px] overflow-hidden rounded-lg border border-border bg-card shadow-sm md:grid-cols-[280px_1fr]">
        <aside className="border-b border-border md:border-b-0 md:border-r">
          <div className="border-b border-border p-4 flex items-center justify-between">
            <h2 className="font-semibold">Conversations</h2>
            <span className="text-xs text-muted-foreground">{conversations.length}</span>
          </div>
          {conversationsQuery.isLoading ? <p className="p-4 text-sm text-muted-foreground">Loading conversations...</p> : null}
          {conversationsQuery.isError ? <p className="p-4 text-sm font-medium text-red-600">{conversationsQuery.error.message}</p> : null}
          {!conversationsQuery.isLoading && conversations.length === 0 ? (
            <div className="p-4 grid gap-2">
              <p className="text-sm leading-6 text-muted-foreground">
                {user.role === "instructor"
                  ? "No conversations yet. Enrolled students can start a chat with you."
                  : "No conversations yet. Start a direct chat with your course instructor."}
              </p>
              {canStartChat ? (
                <button
                  type="button"
                  onClick={() => setShowNewChat(true)}
                  className="inline-flex h-8 w-fit items-center gap-1 rounded-md border border-border px-2.5 text-xs font-medium hover:bg-muted"
                >
                  <Plus className="h-3.5 w-3.5" /> Start chat
                </button>
              ) : null}
            </div>
          ) : null}
          <div className="grid gap-1 p-2">
            {conversations.map((conversation) => {
              const online = isAnyParticipantOnline(conversation, currentUserId, onlineUsers);
              return (
                <button
                  key={conversation._id}
                  onClick={() => setSelectedId(conversation._id)}
                  className={`grid gap-1 rounded-md p-3 text-left text-sm transition ${conversation._id === selectedId ? "bg-muted font-medium" : "hover:bg-muted/60"}`}
                >
                  <span className="flex items-center gap-2 text-foreground">
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 ${online ? "bg-emerald-500" : "bg-slate-400/70"}`}
                      title={online ? "Online" : "Offline"}
                    />
                    <span className="truncate">{participantName(conversation, currentUserId)}</span>
                  </span>
                  <span className="line-clamp-1 pl-4 text-xs text-muted-foreground">
                    {conversation.lastMessage?.body || "No messages yet"}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="flex min-h-[420px] flex-col">
          {selectedId ? (
            <>
              <div className="border-b border-border p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full shrink-0 ${selectedOnline ? "bg-emerald-500" : "bg-slate-400/70"}`}
                  />
                  <h2 className="font-semibold">
                    {participantName(selectedConversation, currentUserId)}
                  </h2>
                  {selectedOnline ? (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Online</span>
                  ) : null}
                </div>
                {typingUser ? <span className="text-xs text-muted-foreground italic">{typingUser} is typing...</span> : null}
              </div>
              <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 max-h-[500px]">
                {messagesQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading messages...</p> : null}
                {messagesQuery.isError ? <p className="text-sm font-medium text-red-600">{messagesQuery.error.message}</p> : null}
                {!messagesQuery.isLoading && messages.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground my-auto">
                    Send a message to start the conversation.
                  </p>
                ) : null}
                {messages.map((message) => {
                  const mine = String(message.sender?._id || message.sender) === currentUserId;
                  return (
                    <div
                      key={message._id}
                      className={`max-w-[80%] rounded-lg px-3.5 py-2.5 text-sm shadow-sm ${
                        mine ? "self-end bg-primary text-primary-foreground" : "bg-muted text-foreground"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.body}</p>
                      <p className={`mt-1 text-[11px] ${mine ? "text-primary-foreground/75" : "text-muted-foreground"}`}>
                        {mine ? "You" : message.sender?.name || "Member"} ·{" "}
                        {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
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
