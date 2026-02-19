#!/bin/bash

# Navigate to backend directory
cd python-backend

# Install necessary dependencies
echo "Installing dependencies..."
pip3 install fastapi uvicorn

# Run the server
echo "Starting server..."
uvicorn main:app --reload
