# TiketCakra - Separated Containers Setup

Dokumentasi ini menjelaskan cara menjalankan TiketCakra dengan container terpisah untuk backend server dan frontend.

## Arsitektur Container

### Container yang Tersedia:
1. **tiketcakra-postgres** - Database PostgreSQL
2. **tiketcakra-redis** - Redis untuk caching dan session
3. **tiketcakra-server** - Backend API Express.js
4. **tiketcakra-frontend** - Frontend React dengan Nginx

### Port Mapping:
- **Frontend**: http://localhost:8080 (Nginx)
- **Backend API**: http://localhost:3001 (Express.js)
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## File Konfigurasi

### Dockerfile Terpisah:
- `Dockerfile.server` - Build backend server
- `Dockerfile.frontend` - Build frontend dengan Nginx
- `nginx.frontend.conf` - Konfigurasi Nginx untuk frontend

### Docker Ignore:
- `.dockerignore.server` - Ignore file untuk backend build
- `.dockerignore.frontend` - Ignore file untuk frontend build

## Cara Menjalankan

### 1. Menjalankan Semua Container
```bash
# Build dan jalankan semua container
pnpm docker:up

# Atau dengan docker-compose langsung
docker-compose up -d
```

### 2. Build Container Terpisah
```bash
# Build hanya backend server
pnpm docker:build:server

# Build hanya frontend
pnpm docker:build:frontend
```

### 3. Monitoring Logs
```bash
# Lihat semua logs
pnpm docker:logs

# Lihat logs backend server saja
pnpm docker:logs:server

# Lihat logs frontend saja
pnpm docker:logs:frontend
```

### 4. Restart Container Terpisah
```bash
# Restart backend server
pnpm docker:restart:server

# Restart frontend
pnpm docker:restart:frontend
```

### 5. Rebuild Container
```bash
# Rebuild semua container
pnpm docker:rebuild
```

### 6. Stop Container
```bash
# Stop semua container
pnpm docker:down
```

## Keuntungan Container Terpisah

### 1. **Skalabilitas**
- Backend dan frontend dapat di-scale secara independen
- Dapat menjalankan multiple instance dari masing-masing service

### 2. **Development Efficiency**
- Rebuild hanya service yang berubah
- Faster development cycle
- Independent deployment

### 3. **Resource Management**
- Better resource allocation
- Isolated processes
- Easier debugging

### 4. **Production Ready**
- Frontend served by Nginx (production-grade web server)
- Backend API terpisah dan dapat di-load balance
- Better security isolation

## Environment Variables

### Backend Server
```env
NODE_ENV=production
DATABASE_URL=postgresql://tiketcakra:tiketcakra123@postgres:5432/tiketcakra
REDIS_URL=redis://redis:6379
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=3000
```

### Frontend
```env
VITE_API_URL=http://localhost:3001/api
```

## Health Checks

- **Backend**: `http://localhost:3001/health`
- **Frontend**: `http://localhost:8080/health`
- **PostgreSQL**: Internal health check dengan `pg_isready`
- **Redis**: Internal health check dengan `redis-cli ping`

## Troubleshooting

### 1. Container Tidak Bisa Start
```bash
# Check logs untuk error
docker-compose logs [service-name]

# Check status container
docker-compose ps
```

### 2. Frontend Tidak Bisa Connect ke Backend
- Pastikan backend server sudah running
- Check environment variable `VITE_API_URL`
- Verify port mapping

### 3. Database Connection Error
- Pastikan PostgreSQL container sudah healthy
- Check DATABASE_URL environment variable
- Verify network connectivity

### 4. Build Error
```bash
# Clean build dengan no-cache
docker-compose build --no-cache

# Remove semua container dan volume
docker-compose down -v
docker system prune -f
```

## Development vs Production

### Development Mode
```bash
# Jalankan dalam development mode (tanpa Docker)
pnpm dev:full
```

### Production Mode
```bash
# Jalankan dengan Docker containers
pnpm docker:up
```

## Network Configuration

Semua container terhubung melalui `tiketcakra-network` bridge network, memungkinkan komunikasi antar container menggunakan service name sebagai hostname.

## Volume Persistence

- **postgres_data**: Data PostgreSQL
- **redis_data**: Data Redis
- **uploads**: File uploads dari aplikasi