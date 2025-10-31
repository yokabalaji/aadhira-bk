cd /var/www/html/services/property-service
# Remove everything except .env
find . -mindepth 1 ! -name '.env' -exec rm -rf {} + 2>/dev/null || true

