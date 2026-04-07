# Agent Orchestrator - Command Center Frontend

This is the interactive frontend for the Multi-Agent Task Orchestrator. It acts as a unified Command Center where users can interact naturally with an ecosystem of specialized AI agents (Task Manager, Notes, Calendar, Business Intelligence).

## Technologies
- React, Vite, TypeScript
- Tailwind CSS
- lucide-react (icons)
- Containerized via Docker for Cloud Run

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```

## Remote Deployment (Google Cloud Run)
Please refer to `cloud_run_deployment_guide.md` in the parent directory for complete instructions. This React app connects dynamically to your public Python backend.
