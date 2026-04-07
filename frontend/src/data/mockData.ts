export interface Task {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high";
  assignedAgent: string;
  dueDate: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  type: "meeting" | "focus" | "break" | "deadline";
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  updatedAt: string;
}

export interface AgentStatus {
  id: string;
  name: string;
  type: "task" | "calendar" | "notes" | "search";
  status: "idle" | "working" | "completed";
  lastAction: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "orchestrator" | "agent";
  agentType?: "task" | "calendar" | "notes" | "search";
  content: string;
  timestamp: string;
  toolCall?: string;
}

export const mockTasks: Task[] = [
  { id: "t1", title: "Prepare Q2 budget report", status: "in_progress", priority: "high", assignedAgent: "Task Agent", dueDate: "2026-04-05" },
  { id: "t2", title: "Review design mockups", status: "todo", priority: "medium", assignedAgent: "Task Agent", dueDate: "2026-04-07" },
  { id: "t3", title: "Update API documentation", status: "done", priority: "low", assignedAgent: "Task Agent", dueDate: "2026-04-02" },
  { id: "t4", title: "Set up CI/CD pipeline", status: "in_progress", priority: "high", assignedAgent: "Task Agent", dueDate: "2026-04-06" },
  { id: "t5", title: "User testing session", status: "todo", priority: "medium", assignedAgent: "Task Agent", dueDate: "2026-04-08" },
];

export const mockEvents: CalendarEvent[] = [
  { id: "e1", title: "Team Standup", date: "2026-04-03", time: "09:00", duration: "30m", type: "meeting" },
  { id: "e2", title: "Deep Work Block", date: "2026-04-03", time: "10:00", duration: "2h", type: "focus" },
  { id: "e3", title: "Design Review", date: "2026-04-03", time: "14:00", duration: "1h", type: "meeting" },
  { id: "e4", title: "Sprint Planning", date: "2026-04-04", time: "11:00", duration: "1.5h", type: "meeting" },
  { id: "e5", title: "Budget Deadline", date: "2026-04-05", time: "17:00", duration: "—", type: "deadline" },
];

export const mockNotes: Note[] = [
  { id: "n1", title: "Architecture Decision: Microservices", content: "Decided to split the monolith into 4 services: auth, billing, core, notifications...", tags: ["architecture", "decisions"], updatedAt: "2026-04-02" },
  { id: "n2", title: "Meeting Notes: Product Sync", content: "Key takeaways: Launch date moved to May 15, new feature prioritization needed...", tags: ["meetings", "product"], updatedAt: "2026-04-01" },
  { id: "n3", title: "Research: AI Agent Frameworks", content: "Compared Google ADK, LangChain, CrewAI. ADK best for Google ecosystem integration...", tags: ["research", "AI"], updatedAt: "2026-03-30" },
];

export const mockAgents: AgentStatus[] = [
  { id: "a1", name: "Task Manager", type: "task", status: "working", lastAction: "Prioritizing Q2 tasks" },
  { id: "a2", name: "Calendar Agent", type: "calendar", status: "idle", lastAction: "Scheduled team standup" },
  { id: "a3", name: "Knowledge Agent", type: "notes", status: "completed", lastAction: "Indexed 3 new notes" },
  { id: "a4", name: "Search Agent", type: "search", status: "idle", lastAction: "Found 5 relevant articles" },
];

export const mockChatHistory: ChatMessage[] = [
  { id: "m1", role: "user", content: "What's my schedule for today and are there any high-priority tasks due this week?", timestamp: "09:15" },
  { id: "m2", role: "orchestrator", content: "I'll coordinate the Calendar and Task agents to get you a comprehensive overview.", timestamp: "09:15" },
  { id: "m3", role: "agent", agentType: "calendar", content: "Today you have: Team Standup (9:00), Deep Work Block (10:00–12:00), and Design Review (14:00).", timestamp: "09:15", toolCall: "calendar.getEvents(date='2026-04-03')" },
  { id: "m4", role: "agent", agentType: "task", content: "You have 2 high-priority tasks due this week:\n1. **Prepare Q2 budget report** — due Apr 5 (in progress)\n2. **Set up CI/CD pipeline** — due Apr 6 (in progress)", timestamp: "09:16", toolCall: "tasks.query(priority='high', due_before='2026-04-10')" },
  { id: "m5", role: "orchestrator", content: "**Summary:** You have 3 events today and 2 high-priority tasks this week. I'd recommend using your Deep Work Block (10:00–12:00) to focus on the Q2 budget report since it's due soonest.", timestamp: "09:16" },
];
