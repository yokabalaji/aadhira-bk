#!/bin/bash
set -e

# Change to the target directory
cd /var/www/html/

# Remove all files and directories except the services folder and .env
find . -mindepth 1 -maxdepth 1 ! -name 'services' ! -name '.env' -exec rm -rf {} \; || true