# Security Guidelines for Docker Deployment

This document outlines security best practices for running the AI Agent Orchestration Frontend in production using Docker.

## Docker Security Features Implemented

### 1. Image Security

- **Multi-stage builds**: Minimizes final image size and attack surface
- **Alpine Linux**: Minimal base image with fewer vulnerabilities
- **Specific version pinning**: Uses `node:20-alpine3.19` for reproducibility
- **Non-root user**: Application runs as `nextjs` user (UID 1001) instead of root
- **Minimal dependencies**: Only production dependencies included in final image

### 2. Container Security

#### Security Options
- `no-new-privileges: true`: Prevents privilege escalation
- `read_only: true`: Read-only root filesystem
- `tmpfs`: Temporary directories mounted in memory
- `cap_drop: ALL`: Drops all capabilities, only adds minimum required

#### Resource Limits
- CPU limit: 2.0 cores max
- Memory limit: 1GB max
- CPU reservation: 0.5 cores minimum
- Memory reservation: 512MB minimum

### 3. Network Security

- **Isolated network**: Frontend runs on dedicated Docker network
- **Port exposure**: Only necessary ports exposed (3000)
- **IPv6 disabled**: Reduces attack surface

### 4. Runtime Security

- **Health checks**: Automatic container health monitoring
- **Logging limits**: Prevents disk exhaustion
- **Signal handling**: Uses `dumb-init` for proper process management
- **Environment variables**: Sensitive data loaded from `.env` files, not hardcoded

## Environment Variables Security

### ⚠️ Never Commit These Files
- `.env`
- `.env.production`
- `.env.local`
- Any file containing secrets

### Recommended Environment Variables

Create a `.env` file with:

```env
# API Configuration
NEXT_PUBLIC_API_BASE_URL=https://api.yourdomain.com

# Security (if needed in future)
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
```

## Deployment Checklist

- [ ] Review and update base image versions regularly
- [ ] Scan images for vulnerabilities: `docker scan ai-agent-frontend`
- [ ] Use secrets management (Docker secrets, Kubernetes secrets, etc.)
- [ ] Enable HTTPS/TLS in production (use reverse proxy like nginx)
- [ ] Set up proper firewall rules
- [ ] Regular security updates: `docker pull node:20-alpine3.19`
- [ ] Monitor container logs for suspicious activity
- [ ] Implement rate limiting at reverse proxy level
- [ ] Use Docker Content Trust for image signing

## Security Scanning

### Scan the built image:

```bash
# Using Docker Scout (recommended)
docker scout cves ai-agent-frontend

# Using Trivy
trivy image ai-agent-frontend

# Using Snyk
docker scan ai-agent-frontend
```

### Automated Security Scanning

Add to CI/CD pipeline:

```yaml
# Example GitHub Actions
- name: Scan Docker image
  run: |
    docker build -t ai-agent-frontend .
    docker scout cves ai-agent-frontend
```

## Updating Base Images

Regularly update to latest secure versions:

```bash
# Check for updates
docker pull node:20-alpine3.19

# Rebuild with updated base
docker-compose build --no-cache
```

## Production Deployment Recommendations

### 1. Use Reverse Proxy

Don't expose Docker container directly. Use nginx or Traefik:

```nginx
# nginx example
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 2. Enable HTTPS/TLS

Always use HTTPS in production. Use Let's Encrypt:

```bash
certbot --nginx -d yourdomain.com
```

### 3. Rate Limiting

Implement rate limiting at reverse proxy or CDN level.

### 4. Content Security Policy

Add CSP headers in next.config.js or reverse proxy.

### 5. Regular Updates

- Update Node.js base image regularly
- Monitor security advisories
- Keep dependencies updated: `npm audit fix`

## Monitoring

Monitor the following:

1. **Container health**: Check health endpoint status
2. **Resource usage**: Monitor CPU and memory
3. **Logs**: Review application logs for errors
4. **Security events**: Monitor for unauthorized access attempts

## Incident Response

If a security incident is detected:

1. Stop the affected container immediately
2. Review logs for compromise indicators
3. Update all dependencies and base images
4. Rotate any exposed credentials
5. Rebuild and redeploy with updated images

## Additional Resources

- [Docker Security Best Practices](https://docs.docker.com/engine/security/)
- [OWASP Docker Security](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)

