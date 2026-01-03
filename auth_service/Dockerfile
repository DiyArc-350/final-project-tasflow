FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install bash for wait-for-it script
RUN apt-get update && apt-get install -y bash && rm -rf /var/lib/apt/lists/*

COPY . .
RUN chmod +x wait-for-it.sh
RUN chmod +x startup.sh

# Wait for auth_db on port 3306 before starting
CMD ["./wait-for-it.sh", "auth_db:3306", "-t", "120", "--", "./startup.sh"]
