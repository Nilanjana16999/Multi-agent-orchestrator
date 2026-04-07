# Agent Orchestrator - Backend Engine

The core backend framework that utilizes the Gemini API combined with the Agent Development Kit (ADK) / Model Context Protocol (MCP) paradigm to orchestrate requests across multiple specific sub-agents. 

## Features
- **Orchestration Logic:** Central ML model determining which tool or agent handles specific intents.
- **Tools/Sub-agents:** Integrated support for Calendar SQLite, Tasks, Notes, and BigQuery data analytics.
- **FastAPI Framework:** Serving agent endpoints and standard interfaces reliably.

## Running Locally

1. Configure environment:
   Make a `.env` file containing your `GEMINI_API_KEY`. (See `.env.example`).
   Ensure `google-credentials.json` is present for BigQuery access.
   
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the development server:
   ```bash
   python main.py
   ```
   *The server runs on `localhost:8001`.*

## Cloud Deployment
Includes a `Dockerfile` properly exposing dynamic `$PORT` variables for seamless Google Cloud Run deployment. See the central `cloud_run_deployment_guide.md` at the project root for comprehensive deployment instructions.
