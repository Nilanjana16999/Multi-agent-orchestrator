import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Loader2, Calendar as CalendarIcon } from "lucide-react";

export function CalendarPanel() {
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`https://orchestrator-backend-994522648258.us-central1.run.app/api/calendar`)
      .then(res => res.json())
      .then(data => {
        setEvents(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  return (
    <div className="glass rounded-lg p-5 border border-agent-calendar/20 bg-agent-calendar/[0.02]">
      <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-agent-calendar animate-pulse" />
        Synced Schedule
        <span className="text-muted-foreground font-mono text-xs ml-auto">Active</span>
      </h3>
      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {isLoading ? (
          <div className="flex h-20 items-center justify-center">
            <Loader2 className="h-4 w-4 animate-spin text-agent-calendar" />
          </div>
        ) : events.length === 0 ? (
          <div className="py-8 text-center bg-secondary/10 rounded-lg border border-dashed border-border">
             <CalendarIcon className="h-5 w-5 mx-auto mb-1 text-muted-foreground/40" />
             <p className="text-[10px] text-muted-foreground font-mono">No upcoming events scheduled.</p>
          </div>
        ) : (
          events.map((event) => (
            <div key={event.id} className="flex items-center gap-4 rounded-md px-3 py-3 border border-agent-calendar/10 bg-agent-calendar/[0.03] hover:bg-agent-calendar/[0.05] transition-colors">
              <div className="text-center min-w-[60px] border-r border-border/50 pr-3">
                <p className="text-[11px] font-bold text-foreground/80 font-mono italic">{event.start_time || '00:00'}</p>
                <p className="text-[9px] font-mono text-muted-foreground/60 uppercase">Start</p>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate text-foreground/90">{event.event_name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="h-1 w-1 rounded-full bg-agent-calendar" />
                  <p className="text-[10px] text-muted-foreground font-mono truncate tracking-tight">{event.end_time ? `Ends at ${event.end_time}` : 'Duration TBD'}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
