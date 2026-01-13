#!/bin/bash

echo "Container started"

# tail -f /dev/null

./wait-for-it.sh $DB_HOST:$DB_PORT --timeout=30 --strict -- echo "Database is up"

npm run build
npm run typeorm:run

npm run start:debug