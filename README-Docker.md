# Docker Deployment Guide - TiketCakra

Panduan lengkap untuk menjalankan aplikasi TiketCakra menggunakan Docker dan Docker Compose.

## 📋 Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- Git
- 4GB RAM minimum
- 10GB disk space

## 🚀 Quick Start

### 1. Clone Repository
```bash
git clone <repository-url>
cd TiketCakra
```

### 2. Setup Environment
```bash
# Copy environment template
cp .env.example .env

# Edit environment variables sesuai kebutuhan
nano .env
```

### 3. Build dan Jalankan
```bash
# Build dan jalankan semua services
pnpm docker:up

# Atau menggunakan docker-compose langsung
docker-compose up -d
```

### 4. Setup Database
```bash
# Jalankan migrasi database
docker-compose exec app pnpm db:migrate:prod

# Seed data awal (optional)
docker-compose exec app pnpm db:seed
```

### 5. Akses Aplikasi
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Database**: localhost:5432
- **Redis**: localhost:6379

## 🛠️ Available Scripts

```bash
# Docker management
pnpm docker:build     # Build Docker image
pnpm docker:run       # Run single container
pnpm docker:up        # Start all services
pnpm docker:down      # Stop all services
pnpm docker:logs      # View logs
pnpm docker:rebuild   # Rebuild dan restart

# Database management
pnpm db:migrate:prod  # Run production migrations
pnpm db:seed          # Seed database
pnpm db:generate      # Generate Prisma client
```

## 🏗️ Architecture

### Services

1. **app** - Aplikasi TiketCakra (Frontend + Backend)
   - Port: 3000 (API), 5173 (Frontend)
   - Dependencies: postgres, redis

2. **postgres** - Database PostgreSQL
   - Port: 5432
   - Volume: postgres_data

3. **redis** - Cache dan Session Store
   - Port: 6379
   - Volume: redis_data

4. **nginx** - Reverse Proxy (Optional)
   - Port: 80, 443
   - Load balancing dan SSL termination

### Network
- Custom bridge network: `tiketcakra-network`
- Internal service communication
- Isolated dari host network

## ⚙️ Configuration

### Environment Variables

**Database**
```env
DATABASE_URL=postgresql://tiketcakra:tiketcakra123@postgres:5432/tiketcakra
REDIS_URL=redis://redis:6379
```

**Security**
```env
JWT_SECRET=your-super-secret-jwt-key
BCRYPT_ROUNDS=12
SESSION_SECRET=your-session-secret
```

**Server**
```env
NODE_ENV=production
PORT=3000
VITE_PORT=5173
```

### Volume Mounts

```yaml
volumes:
  - postgres_data:/var/lib/postgresql/data  # Database persistence
  - redis_data:/data                        # Redis persistence
  - ./uploads:/app/uploads                  # File uploads
```

## 🔧 Development

### Development Mode
```bash
# Jalankan hanya database services
docker-compose up postgres redis -d

# Jalankan aplikasi di host untuk development
pnpm dev:full
```

### Hot Reload
```bash
# Mount source code untuk hot reload
docker-compose -f docker-compose.dev.yml up
```

### Debug Mode
```bash
# Jalankan dengan debug logs
docker-compose up --build
docker-compose logs -f app
```

## 📊 Monitoring

### Health Checks
- **App**: `curl http://localhost:3000/health`
- **Database**: `pg_isready -U tiketcakra`
- **Redis**: `redis-cli ping`

### Logs
```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f app
docker-compose logs -f postgres
docker-compose logs -f redis
```

### Resource Usage
```bash
# Monitor resource usage
docker stats

# View container details
docker-compose ps
```

## 🔒 Security

### Production Checklist

- [ ] Change default passwords
- [ ] Set strong JWT secrets
- [ ] Enable SSL/TLS
- [ ] Configure firewall rules
- [ ] Set up backup strategy
- [ ] Enable log rotation
- [ ] Configure rate limiting
- [ ] Set up monitoring alerts

### SSL Configuration

1. Obtain SSL certificates
2. Place certificates in `./ssl/` directory
3. Uncomment SSL configuration in `nginx.conf`
4. Restart nginx service

## 🚨 Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Check port usage
lsof -i :3000
lsof -i :5173
lsof -i :5432

# Kill process or change ports in docker-compose.yml
```

**Database Connection Failed**
```bash
# Check database status
docker-compose logs postgres

# Reset database
docker-compose down -v
docker-compose up postgres -d
```

**Build Failures**
```bash
# Clean build
docker system prune -a
docker-compose build --no-cache
```

**Permission Issues**
```bash
# Fix file permissions
sudo chown -R $USER:$USER .
chmod +x scripts/*
```

### Debug Commands

```bash
# Enter container shell
docker-compose exec app sh
docker-compose exec postgres psql -U tiketcakra
docker-compose exec redis redis-cli

# Check container status
docker-compose ps
docker inspect tiketcakra-app

# View container resources
docker stats tiketcakra-app
```

## 📦 Backup & Restore

### Database Backup
```bash
# Create backup
docker-compose exec postgres pg_dump -U tiketcakra tiketcakra > backup.sql

# Restore backup
docker-compose exec -T postgres psql -U tiketcakra tiketcakra < backup.sql
```

### Volume Backup
```bash
# Backup volumes
docker run --rm -v tiketcakra_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_backup.tar.gz -C /data .
docker run --rm -v tiketcakra_redis_data:/data -v $(pwd):/backup alpine tar czf /backup/redis_backup.tar.gz -C /data .
```

## 🔄 Updates

### Application Updates
```bash
# Pull latest changes
git pull origin main

# Rebuild dan restart
pnpm docker:rebuild

# Run migrations
docker-compose exec app pnpm db:migrate:prod
```

### Service Updates
```bash
# Update base images
docker-compose pull
docker-compose up -d
```

## 📞 Support

Jika mengalami masalah:

1. Periksa logs: `docker-compose logs -f`
2. Periksa status services: `docker-compose ps`
3. Periksa resource usage: `docker stats`
4. Restart services: `docker-compose restart`
5. Rebuild jika perlu: `pnpm docker:rebuild`

---

**Note**: Pastikan untuk mengubah semua password default dan secret keys sebelum deployment ke production!