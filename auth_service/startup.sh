#!/bin/bash
# Startup script for auth_service
# This script seeds the superadmin user and then starts the FastAPI server

echo "Starting auth service..."

# Wait a moment for database to be fully ready
sleep 5

# Run the seed script
echo "Seeding superadmin user..."
python3 seed_superadmin.py

# Start the FastAPI server
echo "Starting FastAPI server..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
