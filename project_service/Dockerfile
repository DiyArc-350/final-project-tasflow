FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install bash for wait-for-it script
RUN apt-get update && apt-get install -y bash && rm -rf /var/lib/apt/lists/*

COPY . .
RUN chmod +x wait-for-it.sh

# Wait for project_db on port 3306 before starting
CMD ["./wait-for-it.sh", "project_db:3306", "-t", "120", "--", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
