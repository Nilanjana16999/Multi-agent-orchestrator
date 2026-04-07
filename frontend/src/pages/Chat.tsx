import { ChatInterface } from "@/components/ChatInterface";
import { AgentStatusBadge } from "@/components/AgentStatusBadge";
import { mockAgents } from "@/data/mockData";
import { CheckSquare, Calendar, BookOpen, Search } from "lucide-react";

const agentIcons = { task: CheckSquare, calendar: Calendar, notes: BookOpen, search: Search };
const agentColors = { task: "text-agent-task", calendar: "text-agent-calendar", notes: "text-agent-notes", search: "text-agent-search" };

const Chat = () => {
  return (
    <div className="h-[calc(100vh-3rem)] flex">
      <div className="flex-1 flex flex-col">
        <ChatInterface />
      </div>
      {/* Agent sidebar */}
      <div className="hidden lg:flex w-64 border-l border-border flex-col p-4 gap-3">
        <h3 className="text-xs font-semibold text-muted-foreground font-mono uppercase tracking-wider">Active Agents</h3>
        {mockAgents.map((agent) => {
          const Icon = agentIcons[agent.type];
          return (
            <div key={agent.id} className="flex items-center gap-2.5 p-2 rounded-md bg-secondary/30">
              <Icon className={`h-4 w-4 ${agentColors[agent.type]}`} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{agent.name}</p>
                <p className="text-[10px] text-muted-foreground font-mono truncate">{agent.lastAction}</p>
              </div>
              <AgentStatusBadge status={agent.status} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Chat;
