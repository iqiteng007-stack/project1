# ClinicKeeper VPS Deployment Guide

## 📦 Package Information
- **Package Name**: ClinicKeeper_VPS.tar.gz
- **Application Type**: Full-stack Node.js (Express + React + PostgreSQL)
- **Size**: ~42MB (excluding node_modules)

## 🚀 Deployment Steps

### 1. Prerequisites on VPS
Ensure your VPS has:
- **Node.js** 20.x or higher
- **PostgreSQL** 16.x or higher
- **npm** (comes with Node.js)
- At least 2GB RAM
- 10GB disk space

### 2. Upload to VPS
```bash
# Upload the package to your VPS
scp ClinicKeeper_VPS.tar.gz user@your-vps-ip:/path/to/deploy/
```

### 3. Extract and Setup
```bash
# SSH into your VPS
ssh user@your-vps-ip

# Create deployment directory
mkdir -p /var/www/clinickeeper
cd /var/www/clinickeeper

# Extract the package
tar -xzf ~/ClinicKeeper_VPS.tar.gz

# Install dependencies
npm install
```

### 4. Configure Environment Variables
Create a `.env` file or set environment variables:

```bash
# Create .env file
cat > .env << 'EOF'
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/clinickeeper

# Optional: Increase session security
SESSION_SECRET=your-secure-random-string-here
EOF
```

**Important Environment Variables:**
- `DATABASE_URL` - PostgreSQL connection string (REQUIRED)
- `NODE_ENV` - Set to "production" for deployment
- `PORT` - Application port (default: 5000)

### 5. Database Setup
```bash
# Create PostgreSQL database
sudo -u postgres createdb clinickeeper
sudo -u postgres createuser clinickeeper_user -P

# Grant privileges
sudo -u postgres psql
# In psql:
GRANT ALL PRIVILEGES ON DATABASE clinickeeper TO clinickeeper_user;
\q

# Push database schema
npm run db:push
```

### 6. Build the Application
```bash
# Build the frontend
npm run build
```

### 7. Run the Application

#### Option A: Direct Run (for testing)
```bash
npm start
```

#### Option B: Using PM2 (recommended for production)
```bash
# Install PM2 globally
npm install -g pm2

# Start the application
pm2 start npm --name "clinickeeper" -- start

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Follow the instructions printed by pm2 startup
```

### 8. Configure Nginx (Optional but Recommended)
```bash
# Install nginx
sudo apt install nginx

# Create nginx configuration
sudo nano /etc/nginx/sites-available/clinickeeper
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/clinickeeper /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 9. SSL/HTTPS Setup (Recommended)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com
```

## 🔐 Security Checklist

- [ ] Change default admin password (admin@hospital.com / admin123)
- [ ] Set strong `SESSION_SECRET` in environment variables
- [ ] Configure firewall (UFW)
- [ ] Enable HTTPS with SSL certificate
- [ ] Restrict PostgreSQL to localhost only
- [ ] Regular database backups
- [ ] Keep Node.js and dependencies updated

## 📊 Monitoring

### Check Application Status
```bash
# If using PM2
pm2 status
pm2 logs clinickeeper

# Check process
ps aux | grep node
```

### Database Backups
```bash
# Create backup
pg_dump -U clinickeeper_user clinickeeper > backup_$(date +%Y%m%d).sql

# Restore backup
psql -U clinickeeper_user clinickeeper < backup_20241021.sql
```

## 🔄 Updates and Maintenance

### Updating the Application
```bash
# Stop the application
pm2 stop clinickeeper

# Backup current version
tar -czf backup_$(date +%Y%m%d).tar.gz .

# Upload and extract new version
# ... (repeat steps 2-3)

# Install new dependencies
npm install

# Run database migrations
npm run db:push

# Rebuild
npm run build

# Restart
pm2 restart clinickeeper
```

## 🆘 Troubleshooting

### Application won't start
1. Check logs: `pm2 logs clinickeeper`
2. Verify environment variables are set
3. Ensure PostgreSQL is running: `sudo systemctl status postgresql`
4. Check port availability: `sudo netstat -tlnp | grep 5000`

### Database connection errors
1. Verify DATABASE_URL is correct
2. Test connection: `psql $DATABASE_URL`
3. Check PostgreSQL is accepting connections
4. Verify user permissions

### Can't access from browser
1. Check firewall: `sudo ufw status`
2. Open port: `sudo ufw allow 5000` or `sudo ufw allow 80` (if using nginx)
3. Verify nginx is running: `sudo systemctl status nginx`

## 📝 Default Login Credentials
- **Email**: admin@hospital.com
- **Password**: admin123
- **⚠️ CHANGE IMMEDIATELY AFTER FIRST LOGIN**

## 🔗 Useful Commands

```bash
# View logs
pm2 logs clinickeeper --lines 100

# Restart application
pm2 restart clinickeeper

# Stop application
pm2 stop clinickeeper

# Monitor resources
pm2 monit

# View process details
pm2 show clinickeeper
```

## 📧 Support
For issues or questions, refer to the application documentation or contact your system administrator.
