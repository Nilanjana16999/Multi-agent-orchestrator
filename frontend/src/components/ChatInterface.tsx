import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, CheckSquare, Calendar, BookOpen, Search, Zap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mockChatHistory, type ChatMessage } from "@/data/mockData";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const agentConfig = {
  task: { icon: CheckSquare, label: "Task Agent", color: "text-agent-task border-agent-task/30 bg-agent-task/5" },
  calendar: { icon: Calendar, label: "Calendar Agent", color: "text-agent-calendar border-agent-calendar/30 bg-agent-calendar/5" },
  notes: { icon: BookOpen, label: "Knowledge Agent", color: "text-agent-notes border-agent-notes/30 bg-agent-notes/5" },
  search: { icon: Search, label: "Search Agent", color: "text-agent-search border-agent-search/30 bg-agent-search/5" },
};

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex gap-3 justify-end animate-in fade-in slide-in-from-right-2 duration-300">
        <div className="max-w-[75%]">
          <div className="rounded-lg bg-primary/15 border border-primary/20 px-4 py-3 shadow-none backdrop-blur-sm">
            <p className="text-sm">{message.content}</p>
          </div>
          <p className="text-[10px] text-muted-foreground font-mono mt-1 text-right">{message.timestamp}</p>
        </div>
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center border border-border">
          <User className="h-4 w-4 text-foreground/70" />
        </div>
      </div>
    );
  }

  if (message.role === "orchestrator") {
    return (
      <div className="flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center glow-primary border border-primary/20">
          <Zap className="h-4 w-4 text-primary" />
        </div>
        <div className="max-w-[75%]">
          <p className="text-[10px] font-mono text-primary mb-1 font-bold">Orchestrator</p>
          <div className="rounded-lg glass px-4 py-3 border border-primary/20 bg-primary/[0.02]">
            <p className="text-sm" dangerouslySetInnerHTML={{ __html: message.content.replace(/\*\*(.*?)\*\*/g, '<strong class="text-primary/90">$1</strong>') }} />
          </div>
          <p className="text-[10px] text-muted-foreground font-mono mt-1">{message.timestamp}</p>
        </div>
      </div>
    );
  }

  const config = message.agentType ? agentConfig[message.agentType] : null;
  const AgentIcon = config?.icon || Bot;

  return (
    <div className="flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
      <div className={cn("flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border", config?.color || "bg-secondary text-foreground")}>
        <AgentIcon className="h-4 w-4" />
      </div>
      <div className="max-w-[75%]">
        <p className={cn("text-[10px] font-mono mb-1 font-semibold", config ? config.color.split(" ")[0] : "text-muted-foreground")}>
          {config?.label || "Specialized Sub-Agent"}
        </p>
        {message.toolCall && (
          <div className="rounded-md bg-secondary/80 border border-border px-3 py-1.5 mb-2 font-mono text-[11px] text-muted-foreground">
            <span className="text-primary/60">→</span> {message.toolCall}
          </div>
        )}
        <div className={cn("rounded-lg glass px-4 py-3 border", config ? config.color.split(" ").slice(1).join(" ") : "border-border")}>
          <p className="text-sm whitespace-pre-line" dangerouslySetInnerHTML={{ __html: message.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
        </div>
        <p className="text-[10px] text-muted-foreground font-mono mt-1">{message.timestamp}</p>
      </div>
    </div>
  );
}

export function ChatInterface() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(mockChatHistory);
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleNewChat = () => setMessages([]);
    window.addEventListener('new-chat', handleNewChat);
    return () => window.removeEventListener('new-chat', handleNewChat);
  }, []);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch(`https://orchestrator-backend-994522648258.us-central1.run.app/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: input,
          history: messages.map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (!response.ok) throw new Error("Backend unavailable");

      const data = await response.json();
      
      const newMessages: ChatMessage[] = [];
      
      // If there were steps, show them as specialized agent actions
      if (data.steps && data.steps.length > 0) {
        data.steps.forEach((step: any, idx: number) => {
          if (step.agent === "orchestrator" && step.thought.trim()) {
             newMessages.push({
               id: `step-${Date.now()}-${idx}`,
               role: "orchestrator",
               content: step.thought.trim(),
               timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
             });
          } else if (step.agent && step.agent !== "orchestrator") {
             const agentType = step.agent.includes('task') ? 'task' : 
                               step.agent.includes('calendar') ? 'calendar' :
                               step.agent.includes('notes') ? 'notes' : 'search';
             newMessages.push({
               id: `step-${Date.now()}-${idx}`,
               role: "agent",
               agentType: agentType as any,
               content: step.thought || "Processing internal request...",
               toolCall: step.toolCall,
               timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
             });
          }
        });
      }

      newMessages.push({
        id: `orchestrator-${Date.now()}`,
        role: "orchestrator",
        content: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });

      setMessages(prev => [...prev, ...newMessages]);
    } catch (error) {
      console.error(error);
      toast.error("Failed to connect to the Agent Backend. Please ensure it is running on port 8000.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background/50">
      <div ref={scrollAreaRef} className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-40 grayscale-[0.5]">
            <Bot className="h-10 w-10 mb-2" />
            <p className="text-sm font-mono">System Standby: Awaiting Instructions</p>
          </div>
        )}
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <div className="flex gap-3 animate-pulse">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Loader2 className="h-4 w-4 animate-spin text-primary/50" />
            </div>
            <div className="max-w-[50%] h-12 bg-secondary/30 rounded-lg border border-border" />
          </div>
        )}
      </div>
      <div className="border-t border-border p-4 bg-background">
        <div className="flex gap-2 max-w-4xl mx-auto">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask your agents to manage tasks, analyze data, or research..."
            className="flex-1 bg-secondary/50 border border-border rounded-lg px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 transition-all"
          />
          <Button onClick={handleSend} disabled={isLoading} size="icon" className="shrink-0 transition-transform active:scale-95">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground font-mono mt-2 text-center select-none">
          Unified Multi-Agent Orchestrator · Connected to Gemini API
        </p>
      </div>
    </div>
  );
}
