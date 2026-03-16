# Nginx Configuration Fix for Brain Half (AWS EC2)

To fix the "405 Method Not Allowed" error for the Redaction tool and the missing asset errors, update your Nginx configuration.

### 1. Identify your Nginx configuration file
Common locations:
- `/etc/nginx/sites-available/default`
- `/etc/nginx/conf.d/brainhalf.conf`

### 2. Update the `server` block
Add the following locations to handle the new backend endpoints and ensure icons are served correctly.

```nginx
server {
    # ... existing config (root, index, server_name)

    # 1. ADD THIS for the Redaction Tool API
    location /redact {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Increase upload limit for larger PDFs
        client_max_body_size 50M;
    }

    # 2. OPTIONAL: Add an /api prefix proxy (Good practice)
    location /api/ {
        proxy_pass http://localhost:8000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        client_max_body_size 50M;
    }

    # 3. FIX for missing icons (Fallback to logo.png)
    location ~* \.(svg|png|ico|jpg|jpeg)$ {
        root /home/ubuntu/brainhalf/frontend/dist;
        try_files $uri /logo.png;
    }

    # Existing React Router SPA fix
    location / {
        root /home/ubuntu/brainhalf/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
}
```

### 3. Apply changes
Run these commands in your EC2 terminal:

```bash
# Test the configuration for syntax errors
sudo nginx -t

# Reload Nginx to apply changes
sudo systemctl reload nginx
```

### Why this is needed:
- **405 Error**: Nginx was trying to serve `/redact` as a static file. Since you were sending a `POST` request, Nginx blocked it. The new block tells Nginx to send those requests to your FastAPI backend.
- **Missing Assets**: Some browsers look for specific icons like `favicon-32x32.png` or `brainhalf-logo.svg`. The added location block tells Nginx to use `logo.png` as a fallback if the specific icon isn't found.
