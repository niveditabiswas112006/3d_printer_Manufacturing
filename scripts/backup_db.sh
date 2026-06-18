#!/bin/bash
# Backup MySQL Database Script

BACKUP_DIR="/var/backups/3dprint"
DB_USER="root"
DB_PASS="root"
DB_NAME="3dprint_cloud"
DATE=$(date +"%Y%m%d_%H%M%S")

mkdir -p $BACKUP_DIR
docker exec 3dprint_mysql mysqldump -u$DB_USER -p$DB_PASS $DB_NAME > $BACKUP_DIR/backup_$DATE.sql

if [ $? -eq 0 ]; then
  echo "Database backup successful: backup_$DATE.sql"
else
  echo "Database backup failed"
  exit 1
fi

# Keep only last 7 days of backups
find $BACKUP_DIR -type f -name "*.sql" -mtime +7 -delete
