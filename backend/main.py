import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional, Any
from google import genai
from google.genai import types
from google.cloud import bigquery
import sqlite3
from datetime import datetime

# Load environment variables
load_dotenv()

# Configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
PROJECT_ID = os.getenv("GOOGLE_PROJECT_ID", "gen-lang-client-0810962654")
os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = os.path.join(os.getcwd(), "google-credentials.json")

# Initialize Gemini Client (New Unified SDK)
client = genai.Client(api_key=GEMINI_API_KEY)

# Initialize BigQuery Client
try:
    bq_client = bigquery.Client(project=PROJECT_ID)
except Exception as e:
    print(f"BigQuery initialization failed: {e}")
    bq_client = None

app = FastAPI(title="Agent Orchestrator API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# DB Initialization
def init_db():
    conn = sqlite3.connect("orchestrator.db")
    cursor = conn.cursor()
    cursor.execute('''CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, status TEXT DEFAULT 'pending', due_date TEXT)''')
    cursor.execute('''CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, content TEXT, tags TEXT)''')
    cursor.execute('''CREATE TABLE IF NOT EXISTS calendar (id INTEGER PRIMARY KEY AUTOINCREMENT, event_name TEXT, start_time TEXT, end_time TEXT)''')
    
    # Initialize agents status
    cursor.execute('''CREATE TABLE IF NOT EXISTS agents (id TEXT PRIMARY KEY, name TEXT, type TEXT, status TEXT, lastAction TEXT)''')
    
    # Default agent states
    default_agents = [
        ("a1", "Task Manager", "task", "idle", "Ready"),
        ("a2", "Calendar Agent", "calendar", "idle", "Ready"),
        ("a3", "Knowledge Agent", "notes", "idle", "Ready"),
        ("a4", "Search Agent", "search", "idle", "Ready")
    ]
    for agent in default_agents:
        cursor.execute("INSERT OR IGNORE INTO agents (id, name, type, status, lastAction) VALUES (?, ?, ?, ?, ?)", agent)
        
    conn.commit()
    conn.close()

init_db()

# --- Specialized Tools (Simulated Sub-Agents) ---

def task_manager_agent(action: str, title: Optional[str] = None, due_date: Optional[str] = None):
    """
    Sub-agent for managing tasks. 
    Args:
        action: The action to perform. Either 'add' or 'list'.
        title: The title of the task (required for 'add').
        due_date: The due date of the task (optional).
    """
    conn = sqlite3.connect("orchestrator.db")
    cursor = conn.cursor()
    if action == "add":
        cursor.execute("INSERT INTO tasks (title, due_date) VALUES (?, ?)", (title, due_date))
        conn.commit()
        res = f"Task '{title}' successfully added and assigned to the Task Agent."
    else:
        cursor.execute("SELECT * FROM tasks")
        res = [dict(zip(['id', 'title', 'status', 'due_date'], row)) for row in cursor.fetchall()]
    conn.close()
    return res

def notes_agent(action: str, content: Optional[str] = None, tags: Optional[str] = None):
    """
    Sub-agent for taking notes and knowledge management. 
    Args:
        action: Either 'save' to record information or 'query' to retrieve all notes.
        content: The content of the note (required for 'save').
        tags: Optional tags comma separated (optional).
    """
    conn = sqlite3.connect("orchestrator.db")
    cursor = conn.cursor()
    if action == "save":
        cursor.execute("INSERT INTO notes (content, tags) VALUES (?, ?)", (content, tags))
        conn.commit()
        res = "Information successfully captured and saved by the Knowledge Agent."
    else:
        cursor.execute("SELECT * FROM notes")
        res = [dict(zip(['id', 'content', 'tags'], row)) for row in cursor.fetchall()]
    conn.close()
    return res

def business_intelligence_agent(query_type: str, detail: Optional[str] = None):
    """
    Sub-agent for analyzing business data via BigQuery. 
    Args:
        query_type: Type of analysis. Choose 'sales_summary' for totals or 'product_analysis' for specific products.
        detail: Product name for product_analysis (optional).
    """
    if not bq_client: return "BigQuery service unavailable."
    
    # Matches the schema from the previous Business Insights project
    sql = "SELECT product_name, SUM(revenue) as total_revenue FROM `business_data.sales_data` GROUP BY 1 ORDER BY 2 DESC LIMIT 5"
    if query_type == "product_analysis" and detail:
        sql = f"SELECT * FROM `business_data.sales_data` WHERE product_name LIKE '%{detail}%' LIMIT 10"
        
    try:
        query_job = bq_client.query(sql)
        results = [dict(row) for row in query_job]
        return results
    except Exception as e:
        return f"Business Intelligence Agent Error: {str(e)}"

def information_search_agent(query: str):
    """
    Sub-agent for general facts and knowledge search. 
    Args:
        query: The search query to look up.
    """
    # Simulate search-agent logic
    return f"Research result for '{query}': The requested domain shows a growth trajectory of 15% annually in AI-driven task orchestration."

def calendar_agent(action: str, event_name: Optional[str] = None, start_time: Optional[str] = None, end_time: Optional[str] = None):
    """
    Sub-agent for managing the schedule and calendar events.
    Args:
        action: The action to perform. Either 'add' or 'list'.
        event_name: The name of the event (required for 'add').
        start_time: Event start time (e.g., '10:00') (optional).
        end_time: Event end time (e.g., '11:00') (optional).
    """
    conn = sqlite3.connect("orchestrator.db")
    cursor = conn.cursor()
    if action == "add":
        cursor.execute("INSERT INTO calendar (event_name, start_time, end_time) VALUES (?, ?, ?)", (event_name, start_time, end_time))
        conn.commit()
        res = f"Event '{event_name}' scheduled successfully."
    else:
        cursor.execute("SELECT * FROM calendar")
        res = [dict(zip(['id', 'event_name', 'start_time', 'end_time'], row)) for row in cursor.fetchall()]
    conn.close()
    return res

# --- API Models ---

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[Dict[str, str]]] = None

# --- Orchestrator Logic ---

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        tools = [task_manager_agent, notes_agent, business_intelligence_agent, information_search_agent, calendar_agent]
        
        formatted_history = []
        if request.history:
            for msg in request.history:
                # Map frontend roles to GenAI roles ('user' or 'model')
                if msg["role"] == "user":
                    formatted_history.append(types.Content(role="user", parts=[types.Part.from_text(text=msg["content"])]))
                elif msg["role"] == "orchestrator":
                    formatted_history.append(types.Content(role="model", parts=[types.Part.from_text(text=msg["content"])]))
                # Note: We deliberately drop 'agent' steps from history to prevent polluting the model's memory with old raw tool logs
        
        # We use a chat session and manual tool calling to intercept and capture all steps
        # Inject the current datetime into the prompt so the AI knows exactly when "today" and "tomorrow" is.
        current_time = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        chat = client.chats.create(
            model='gemini-2.0-flash',
            config=types.GenerateContentConfig(
                tools=tools,
                system_instruction=(
                    f"You are the Primary Orchestrator. The current system date and time is {current_time}.\n"
                    "You manage several sub-agents: "
                    "Task Agent, Notes Agent, BI Agent, Calendar Agent and Search Agent. "
                    "Coordinate between them to fulfill the user's request. "
                    "You MUST use tools when interacting with data. "
                    "If the user uses relative dates like 'tomorrow', calculate it yourself from the current system date.\n"
                    "To summarize: think first (put your reasoning in the response text), then call the required tool."
                ),
                temperature=0.3, # Lower temperature for more reliable tool calls
                automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True)
            ),
            history=formatted_history
        )
        
        response = chat.send_message(request.message)
        
        steps = []
        max_iterations = 5
        iteration = 0
        
        while iteration < max_iterations:
            iteration += 1
            
            # If no function calls are requested by the model, we are done
            # We break BEFORE appending the text to steps, solving the duplicate message issue
            if not response.function_calls:
                break
                
            # Record the model's text thought if present (this is an intermediate reasoning step)
            if response.text:
                 steps.append({"agent": "orchestrator", "thought": response.text})
                
            tool_responses = []
            
            for call in response.function_calls:
                name = call.name
                args = call.args
                # Translate function name back to Agent UI name
                agent_type = "task" if "task" in name else "calendar" if "calendar" in name else "notes" if "notes" in name else "search"
                
                # Update DB: Set agent to working
                conn = sqlite3.connect("orchestrator.db")
                cursor = conn.cursor()
                cursor.execute("UPDATE agents SET status=?, lastAction=? WHERE type=?", ("working", f"Executing {name}...", agent_type))
                conn.commit()
                conn.close()
                
                # Execute tool
                try:
                    res = None
                    if name == "task_manager_agent": res = task_manager_agent(**args)
                    elif name == "notes_agent": res = notes_agent(**args)
                    elif name == "business_intelligence_agent": res = business_intelligence_agent(**args)
                    elif name == "information_search_agent": res = information_search_agent(**args)
                    elif name == "calendar_agent": res = calendar_agent(**args)
                    else: res = "Unknown tool."
                except Exception as e:
                    res = f"Error executing tool: {e}"
                
                # Update DB: Set agent back to idle
                # Format arguments nicely for the UI
                formatted_args = ", ".join([f"{k}='{v}'" if isinstance(v, str) else f"{k}={v}" for k, v in args.items()])
                tool_call_str = f"{name}({formatted_args})"
                
                conn = sqlite3.connect("orchestrator.db")
                cursor = conn.cursor()
                cursor.execute("UPDATE agents SET status=?, lastAction=? WHERE type=?", ("idle", f"Completed: {name}()", agent_type))
                conn.commit()
                conn.close()
                
                res_str = str(res) if res else "Execution complete."
                
                # For dictionaries/lists returned by SQL, format them nicely
                if isinstance(res, list):
                    res_str = "Data retrieved:\n" + "\n".join([str(item) for item in res])
                
                steps.append({
                    "agent": agent_type,
                    "toolCall": tool_call_str,
                    "thought": res_str
                })
                
                # We need to construct the exact response structure GenAI wants
                tool_responses.append(types.Part.from_function_response(
                    name=name,
                    response={"result": res}
                ))
            
            # Send the tool responses back to the model
            response = chat.send_message(tool_responses)

        return {
            "text": response.text,
            "steps": steps
        }

    except Exception as e:
        print(f"Error in chat_endpoint: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/agents")
async def get_all_agents():
    conn = sqlite3.connect("orchestrator.db")
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, type, status, lastAction FROM agents")
    agents = [dict(zip(['id', 'name', 'type', 'status', 'lastAction'], row)) for row in cursor.fetchall()]
    conn.close()
    return agents

@app.get("/api/tasks")
async def get_all_tasks():
    conn = sqlite3.connect("orchestrator.db")
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM tasks")
    tasks = [dict(zip(['id', 'title', 'status', 'due_date'], row)) for row in cursor.fetchall()]
    conn.close()
    return tasks

@app.get("/api/notes")
async def get_all_notes():
    conn = sqlite3.connect("orchestrator.db")
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM notes")
    notes = [dict(zip(['id', 'content', 'tags'], row)) for row in cursor.fetchall()]
    conn.close()
    return notes

@app.get("/api/calendar")
async def get_all_calendar():
    conn = sqlite3.connect("orchestrator.db")
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM calendar")
    events = [dict(zip(['id', 'event_name', 'start_time', 'end_time'], row)) for row in cursor.fetchall()]
    conn.close()
    return events

@app.get("/health")
def health():
    return {"status": "healthy", "model": "gemini-2.0-flash"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8001))
    uvicorn.run(app, host="0.0.0.0", port=port)
