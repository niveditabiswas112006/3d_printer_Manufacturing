#!/bin/bash
# System Health Check

echo "=== System Health ==="
echo "CPU Usage:"
top -bn1 | grep "Cpu(s)" | awk '{print $2 + $4}'
echo "Memory Usage:"
free -m | awk 'NR==2{printf "%.2f%%\n", $3*100/$2 }'
echo "Disk Usage:"
df -h | awk '$NF=="/"{printf "%s\n", $5}'

echo "=== Docker Status ==="
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo "=== API Health ==="
curl -s http://localhost:5000/api || echo "API is down"
echo ""
