import { useEffect, useState } from "react";
import { Loader2, BookOpen } from "lucide-react";

export function NotesPanel() {
  const [notes, setNotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`https://orchestrator-backend-994522648258.us-central1.run.app/api/notes`)
      .then(res => res.json())
      .then(data => {
        setNotes(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  return (
    <div className="glass rounded-lg p-5 border border-agent-notes/20 bg-agent-notes/[0.02]">
      <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-agent-notes animate-pulse" />
        AI Knowledge Base
        <span className="text-muted-foreground font-mono text-xs ml-auto">{notes.length} items</span>
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {isLoading ? (
          <div className="col-span-full flex h-20 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-agent-notes" />
          </div>
        ) : notes.length === 0 ? (
          <div className="col-span-full py-8 text-center border-2 border-dashed border-border/50 rounded-lg">
             <BookOpen className="h-6 w-6 mx-auto mb-2 text-muted-foreground/30" />
             <p className="text-xs text-muted-foreground italic">Your Knowledge Base is currently empty.</p>
          </div>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="rounded-md bg-secondary/30 px-3 py-2.5 border border-border hover:border-agent-notes/30 transition-all hover:bg-agent-notes/[0.03]">
              <p className="text-xs font-semibold truncate text-foreground/80">Information ID: {note.id}</p>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-3 leading-relaxed">{note.content}</p>
              {note.tags && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {note.tags.split(',').map((tag: string) => (
                    <span key={tag} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-agent-notes/10 text-agent-notes/80 border border-agent-notes/10 italic">#{tag.trim()}</span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
