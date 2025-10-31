#!/bin/bash
set -e

# Navigate to the intended directory
cd /var/www/html/services/admin-service || exit 1

# Remove everything except .env
find . -mindepth 1 ! -name '.env' -exec rm -rf {} + 2>/dev/null || true

#
