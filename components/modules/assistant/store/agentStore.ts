"use client";

import * as React from "react";
import type { AgentChannel, AgentDraft } from "../model/types";
import { useAssistant } from "../state/AssistantProvider";

/**
 * Agents turned on in the chat, kept in this browser until agents run on the server. Nothing here runs: an agent
 * keeps what it was told and the lines of who turned it on and paused it. Outside development the assistant drafts
 * no agents, so the store stays empty.
 */
export type AgentFeedLine = { id: string; kind: "turnedOn" | "paused"; at: string };

export type LocalAgent = AgentDraft & {
  id: string;
  status: "on" | "paused";
  createdAt: string;
  /** The chat it was made in. */
  chatId: string | null;
  feed: AgentFeedLine[];
};

type AgentState = { agents: LocalAgent[] };

const EMPTY: AgentState = { agents: [] };
const KEY_PREFIX = "noddo.agents.";

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const read = (key: string): AgentState => {
  if (typeof window === "undefined") return EMPTY;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) ?? "null") as Partial<AgentState> | null;
    return { agents: Array.isArray(parsed?.agents) ? parsed.agents : [] };
  } catch {
    // An unreadable store starts again rather than breaking the list.
    return EMPTY;
  }
};

const createAgentStore = (key: string) => {
  let state = read(key);
  const listeners = new Set<() => void>();
  const commit = (next: AgentState) => {
    state = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // A full or blocked storage keeps the agents for this visit only.
    }
    listeners.forEach((listener) => listener());
  };
  const update = (id: string, change: (agent: LocalAgent) => LocalAgent) =>
    commit({ agents: state.agents.map((agent) => (agent.id === id ? change(agent) : agent)) });
  const line = (kind: AgentFeedLine["kind"]): AgentFeedLine => ({ id: newId(), kind, at: new Date().toISOString() });

  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getState: () => state,
    turnOn: (draft: AgentDraft, chatId: string | null): LocalAgent => {
      const agent: LocalAgent = { ...draft, id: newId(), status: "on", createdAt: new Date().toISOString(), chatId, feed: [line("turnedOn")] };
      commit({ agents: [agent, ...state.agents] });
      return agent;
    },
    setStatus: (id: string, status: LocalAgent["status"]) =>
      update(id, (agent) => ({ ...agent, status, feed: [...agent.feed, line(status === "on" ? "turnedOn" : "paused")] })),
    setChannels: (id: string, tellsIn: AgentChannel[]) => update(id, (agent) => ({ ...agent, tellsIn })),
  };
};

export type AgentStore = ReturnType<typeof createAgentStore>;

const stores = new Map<string, AgentStore>();

const agentStoreFor = (personId: string): AgentStore => {
  const key = `${KEY_PREFIX}${personId}`;
  let store = stores.get(key);
  if (!store) {
    store = createAgentStore(key);
    stores.set(key, store);
  }
  return store;
};

const noSubscribe = () => () => undefined;

/** The person's agents and the store that changes them; none outside the app shell. */
export const useAgents = () => {
  const { personId } = useAssistant();
  const store = React.useMemo(() => (personId ? agentStoreFor(personId) : null), [personId]);
  const state = React.useSyncExternalStore(store?.subscribe ?? noSubscribe, () => store?.getState() ?? EMPTY, () => EMPTY);
  return { agents: state.agents, store };
};
