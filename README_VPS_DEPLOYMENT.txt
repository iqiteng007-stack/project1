================================================================================
  CLINICKEEPER - VPS DEPLOYMENT PACKAGE
================================================================================

Package Contents:
- ClinicKeeper_VPS.tar.gz    (Application files, 42MB)
- DEPLOYMENT_GUIDE.md         (Detailed deployment instructions)
- vps_setup.sh               (Automated setup script)
- README_VPS_DEPLOYMENT.txt  (This file)

================================================================================
  QUICK START GUIDE
================================================================================

1. UPLOAD TO YOUR VPS
   --------------------------
   scp ClinicKeeper_VPS.tar.gz user@your-vps:/path/to/deploy/
   scp vps_setup.sh user@your-vps:/path/to/deploy/

2. EXTRACT ON VPS
   --------------------------
   ssh user@your-vps
   cd /path/to/deploy
   tar -xzf ClinicKeeper_VPS.tar.gz

3. RUN AUTOMATED SETUP
   --------------------------
   chmod +x vps_setup.sh
   ./vps_setup.sh
   
   The script will:
   - Check prerequisites (Node.js, PostgreSQL)
   - Configure database connection
   - Install dependencies
   - Build the application
   - Set up the database schema

4. START THE APPLICATION
   --------------------------
   # Option A: Direct run (for testing)
   npm start
   
   # Option B: Production with PM2 (recommended)
   npm install -g pm2
   pm2 start npm --name clinickeeper -- start
   pm2 save
   pm2 startup

================================================================================
  SYSTEM REQUIREMENTS
================================================================================

Minimum Requirements:
- Node.js 18.x or higher (20.x recommended)
- PostgreSQL 12.x or higher (16.x recommended)
- 2GB RAM
- 10GB disk space
- Ubuntu 20.04+ / Debian 10+ / CentOS 8+ / RHEL 8+

Recommended:
- 4GB RAM
- 20GB disk space
- Nginx for reverse proxy
- SSL certificate (Let's Encrypt)

================================================================================
  ENVIRONMENT VARIABLES
================================================================================

Required:
- DATABASE_URL     PostgreSQL connection string
- NODE_ENV         Set to "production"
- PORT             Application port (default: 5000)

Optional:
- SESSION_SECRET   Random string for session encryption

Example .env file:
```
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/clinickeeper
SESSION_SECRET=your-random-secret-here
```

================================================================================
  DEFAULT CREDENTIALS
================================================================================

Email:    admin@hospital.com
Password: admin123

⚠️  IMPORTANT: Change these credentials immediately after first login!

================================================================================
  FIREWALL CONFIGURATION
================================================================================

If using UFW (Ubuntu):
```
sudo ufw allow 22/tcp      # SSH
sudo ufw allow 80/tcp      # HTTP
sudo ufw allow 443/tcp     # HTTPS
sudo ufw allow 5000/tcp    # App (if not using reverse proxy)
sudo ufw enable
```

================================================================================
  NGINX REVERSE PROXY (RECOMMENDED)
================================================================================

1. Install Nginx:
   sudo apt install nginx

2. Create config file:
   sudo nano /etc/nginx/sites-available/clinickeeper

3. Add configuration (see DEPLOYMENT_GUIDE.md for details)

4. Enable and restart:
   sudo ln -s /etc/nginx/sites-available/clinickeeper /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx

================================================================================
  SSL/HTTPS SETUP
================================================================================

Using Let's Encrypt (Free SSL):
```
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

================================================================================
  MONITORING & LOGS
================================================================================

PM2 Commands:
- pm2 status                 # View application status
- pm2 logs clinickeeper     # View logs
- pm2 restart clinickeeper  # Restart app
- pm2 stop clinickeeper     # Stop app
- pm2 monit                 # Monitor resources

Database Backup:
```
pg_dump -U username dbname > backup_$(date +%Y%m%d).sql
```

================================================================================
  TROUBLESHOOTING
================================================================================

Application won't start:
1. Check logs: pm2 logs clinickeeper
2. Verify environment variables in .env
3. Ensure PostgreSQL is running
4. Check port availability

Database connection error:
1. Verify DATABASE_URL is correct
2. Test: psql $DATABASE_URL
3. Check PostgreSQL is accepting connections

Can't access from browser:
1. Check firewall rules
2. Verify Nginx configuration (if using)
3. Check application is running on correct port

================================================================================
  UPDATING THE APPLICATION
================================================================================

1. Stop the application:
   pm2 stop clinickeeper

2. Backup current version:
   tar -czf backup_$(date +%Y%m%d).tar.gz .

3. Extract new version over existing files

4. Install new dependencies:
   npm install

5. Build:
   npm run build

6. Update database:
   npm run db:push

7. Restart:
   pm2 restart clinickeeper

================================================================================
  SECURITY CHECKLIST
================================================================================

[ ] Changed default admin password
[ ] Set strong SESSION_SECRET
[ ] Configured firewall (UFW/iptables)
[ ] Enabled HTTPS with SSL
[ ] Restricted PostgreSQL to localhost
[ ] Set up regular database backups
[ ] Configured log rotation
[ ] Disabled root SSH login
[ ] Set up fail2ban (optional)
[ ] Regular system updates enabled

================================================================================
  SUPPORT & DOCUMENTATION
================================================================================

For detailed instructions, refer to:
- DEPLOYMENT_GUIDE.md (Comprehensive guide)
- Application documentation (in the app)

For system administration help:
- Node.js docs: https://nodejs.org/docs
- PostgreSQL docs: https://www.postgresql.org/docs
- PM2 docs: https://pm2.keymetrics.io/docs
- Nginx docs: https://nginx.org/en/docs

================================================================================
  VERSION INFORMATION
================================================================================

Package Date: October 2024
Node.js Version: 20.x recommended
PostgreSQL Version: 16.x recommended
Stack: Express.js + React + PostgreSQL

================================================================================
