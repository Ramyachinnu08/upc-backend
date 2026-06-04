# Unique Power Corp — Backend API

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure .env
Edit `.env` file:
```
GMAIL_USER=info@uniquepowercorp.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx   ← Gmail App Password
FRONTEND_URL=https://www.uniquepowercorp.com
```

### How to get Gmail App Password:
1. Go to Google Account → Security
2. Enable 2-Factor Authentication
3. Go to App Passwords
4. Create new → Select "Mail" → Copy the 16-digit password
5. Paste in GMAIL_APP_PASSWORD

### 3. Add PDF Brochures
Place PDF files in `/pdfs/` folder:
```
pdfs/
├── diesel-generator-sets.pdf
├── electrical-control-panels.pdf
├── power-management-systems.pdf
├── marine-generator-systems.pdf
├── solar-power-systems.pdf
├── gas-generator.pdf
├── hybrid-power-solutions.pdf
├── generator-rental-solutions.pdf
└── acoustic-generator-enclosures.pdf
```

### 4. Run Server
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### POST /api/contact
Contact form submission
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "message": "I need a 500 kVA generator"
}
```

### POST /api/brochure
Send product brochure to user email
```json
{
  "email": "john@example.com",
  "productCategory": "Diesel Generator Sets",
  "productName": "CPCBIV+ 7.5 - 20 kVA"
}
```

## Deployment (VPS)

```bash
# Install PM2
npm install -g pm2

# Start server
pm2 start server.js --name upc-backend

# Auto restart on reboot
pm2 startup
pm2 save
```

## NGINX Config (with SSL)
```nginx
server {
    listen 443 ssl;
    server_name api.uniquepowercorp.com;

    ssl_certificate /etc/letsencrypt/live/uniquepowercorp.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/uniquepowercorp.com/privkey.pem;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
