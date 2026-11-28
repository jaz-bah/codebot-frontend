/**
 * Chat realtime — Ably client for the per-user chat channel.
 *
 * Vercel serverless functions cannot hold WebSocket connections, so the old
 * Socket.IO client is replaced by Ably:
 *
 * - The backend publishes `message:new`, `conversation:updated` and
 *   `messages:read` to the caller's own channel (`user:{userId}`).
 * - This client authenticates with a short-lived token request from
 *   `GET /chat/realtime-token` (session cookie via `credentials: "include"`).
 *   Ably refreshes the token automatically when it expires.
 * - The channel is subscribe-only: messages are still SENT via REST, and this
 *   client never publishes.
 */
import * as Ably from "ably";

import { API_URL } from "@/lib/auth-client";

import type {
  ConversationUpdatedEvent,
  MessageNewEvent,
  MessagesReadEvent,
} from "@/types/chat.type";

/* ------------------------------------------------------------------ */
/* Channel + event names                                               */
/* ------------------------------------------------------------------ */

/** Must match the backend's `chatChannelName` (chat.realtime.ts). */
export function chatChannelName(userId: string): string {
  return `user:${userId}`;
}

export const CHAT_EVENTS = {
  messageNew: "message:new",
  conversationUpdated: "conversation:updated",
  messagesRead: "messages:read",
} as const;

/* ------------------------------------------------------------------ */
/* Singleton                                                           */
/* ------------------------------------------------------------------ */

let client: Ably.Realtime | null = null;
let leases = 0;

/** Fetch a signed Ably token request for the current session. */
async function fetchTokenRequest(): Promise<Ably.TokenRequest> {
  const res = await fetch(`${API_URL}/chat/realtime-token`, {
    credentials: "include",
    headers: { accept: "application/json" },
  });
  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new Error(
      payload?.message ?? `Realtime token request failed (${res.status})`
    );
  }
  return (await res.json()) as Ably.TokenRequest;
}

/** One Ably client per tab; `autoConnect: false` — a consumer connects it. */
export function getChatRealtimeClient(): Ably.Realtime {
  if (!client) {
    client = new Ably.Realtime({
      autoConnect: false,
      authCallback: (_params, callback) => {
        void fetchTokenRequest()
          .then((tokenRequest) => callback(null, tokenRequest))
          .catch((error: unknown) =>
            callback(error instanceof Error ? error.message : "Ably auth failed", null)
          );
      },
    });
  }
  return client;
}

/**
 * Reference-counted acquire/release so the shared client survives React
 * StrictMode remounts and multiple consumers without closing under another.
 */
export function acquireChatRealtimeClient(): Ably.Realtime {
  const next = getChatRealtimeClient();
  leases += 1;
  next.connection.connect();
  return next;
}

export function releaseChatRealtimeClient(): void {
  leases = Math.max(0, leases - 1);
  if (leases === 0) client?.connection.close();
}

/** Drop the singleton (used by tests / hard resets). */
export function resetChatRealtime(): void {
  leases = 0;
  client?.connection.close();
  client = null;
}

/* ------------------------------------------------------------------ */
/* Typed channel subscriptions                                         */
/* ------------------------------------------------------------------ */

export type ChatRealtimeHandlers = {
  onMessageNew?: (payload: MessageNewEvent) => void;
  onConversationUpdated?: (payload: ConversationUpdatedEvent) => void;
  onMessagesRead?: (payload: MessagesReadEvent) => void;
};

/**
 * Subscribe the shared client to the current user's channel.
 * Returns an unsubscribe function. Safe to call before the connection is
 * established: the subscription is attached as soon as Ably reports
 * `connected` (and again if the authenticated clientId ever changes).
 */
export function subscribeChatRealtime(
  handlers: ChatRealtimeHandlers
): () => void {
  const realtime = acquireChatRealtimeClient();
  let channel: Ably.RealtimeChannel | null = null;

  const onMessageNew = (message: Ably.Message) =>
    handlers.onMessageNew?.(message.data as MessageNewEvent);
  const onConversationUpdated = (message: Ably.Message) =>
    handlers.onConversationUpdated?.(message.data as ConversationUpdatedEvent);
  const onMessagesRead = (message: Ably.Message) =>
    handlers.onMessagesRead?.(message.data as MessagesReadEvent);

  const detach = () => {
    if (!channel) return;
    channel.unsubscribe(CHAT_EVENTS.messageNew, onMessageNew);
    channel.unsubscribe(CHAT_EVENTS.conversationUpdated, onConversationUpdated);
    channel.unsubscribe(CHAT_EVENTS.messagesRead, onMessagesRead);
    channel = null;
  };

  const attach = () => {
    const userId = realtime.auth.clientId;
    if (!userId) return;
    const next = realtime.channels.get(chatChannelName(userId));
    if (next === channel) return;
    detach();
    channel = next;
    channel.subscribe(CHAT_EVENTS.messageNew, onMessageNew);
    channel.subscribe(CHAT_EVENTS.conversationUpdated, onConversationUpdated);
    channel.subscribe(CHAT_EVENTS.messagesRead, onMessagesRead);
  };

  const onConnected = () => attach();
  realtime.connection.on("connected", onConnected);
  attach();

  return () => {
    realtime.connection.off("connected", onConnected);
    detach();
    releaseChatRealtimeClient();
  };
}
