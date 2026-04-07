FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
# We don't expose a hardcoded port because Cloud Run sets the PORT env var dynamically
CMD ["python", "main.py"]
