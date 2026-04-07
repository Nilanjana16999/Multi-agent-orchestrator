import { useEffect, useState } from "react";
import { AgentCard } from "@/components/AgentCard";
import { TaskPanel } from "@/components/TaskPanel";
import { CalendarPanel } from "@/components/CalendarPanel";
import { NotesPanel } from "@/components/NotesPanel";
import type { AgentStatus } from "@/data/mockData";

const Index = () => {
  const [agents, setAgents] = useState<AgentStatus[]>([]);
  const [lastSync, setLastSync] = useState<string>("Updating...");

  useEffect(() => {
    // Poll agent metrics every 1.5 seconds for live status
    const fetchAgents = () => {
      fetch(`https://orchestrator-backend-994522648258.us-central1.run.app/api/agents`)
        .then(res => res.json())
        .then(data => {
          setAgents(data);
          setLastSync(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        })
        .catch(err => console.error("Could not fetch agents", err));
    };
    
    fetchAgents();
    const interval = setInterval(fetchAgents, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6 max-w-7xl mx-auto space-y-6 gradient-mesh min-h-full">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gradient-primary">Command Center</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">
            {agents.length || 4} agents active · Last sync: {lastSync}
          </p>
        </div>

        {/* Agent Status Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {agents.length === 0 ? (
             // Initial placeholder loading state
             Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="glass rounded-lg p-4 border animate-pulse h-24" />
             ))
          ) : (
             agents.map((agent) => (
               <AgentCard key={agent.id} agent={agent} />
             ))
          )}
        </div>

        {/* Main Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <TaskPanel />
          <CalendarPanel />
        </div>

        {/* Knowledge Base */}
        <NotesPanel />
      </div>
    </div>
  );
};

export default Index;

