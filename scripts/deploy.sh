#!/bin/bash
# Deployment script using Docker Compose

cd "$(dirname "$0")/../docker"

echo "Pulling latest changes..."
git pull origin main

echo "Building and restarting containers..."
docker compose build
docker compose down
docker compose up -d

echo "Deployment complete."
docker ps
