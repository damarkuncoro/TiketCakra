#!/bin/bash

# Docker Setup Script untuk TiketCakra
# Script ini membantu setup dan management Docker deployment

set -e

# Colors untuk output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker tidak terinstall. Silakan install Docker terlebih dahulu."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose tidak terinstall. Silakan install Docker Compose terlebih dahulu."
        exit 1
    fi
    
    print_success "Docker dan Docker Compose terdeteksi."
}

# Setup environment file
setup_env() {
    if [ ! -f ".env" ]; then
        print_info "Membuat file .env dari template..."
        cp .env.example .env
        print_warning "Silakan edit file .env sesuai dengan konfigurasi Anda."
        print_info "File .env telah dibuat. Anda dapat mengeditnya dengan: nano .env"
    else
        print_info "File .env sudah ada."
    fi
}

# Build Docker images
build_images() {
    print_info "Building Docker images..."
    docker-compose build --no-cache
    print_success "Docker images berhasil dibuild."
}

# Start services
start_services() {
    print_info "Starting services..."
    docker-compose up -d
    
    print_info "Menunggu services siap..."
    sleep 10
    
    # Check if services are running
    if docker-compose ps | grep -q "Up"; then
        print_success "Services berhasil dijalankan."
    else
        print_error "Gagal menjalankan services. Periksa logs dengan: docker-compose logs"
        exit 1
    fi
}

# Setup database
setup_database() {
    print_info "Setting up database..."
    
    # Wait for database to be ready
    print_info "Menunggu database siap..."
    sleep 15
    
    # Run migrations
    print_info "Menjalankan database migrations..."
    docker-compose exec -T app pnpm db:migrate:prod
    
    # Seed database (optional)
    read -p "Apakah Anda ingin mengisi database dengan data sample? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_info "Mengisi database dengan data sample..."
        docker-compose exec -T app pnpm db:seed
        print_success "Database berhasil diisi dengan data sample."
    fi
    
    print_success "Database setup selesai."
}

# Show status
show_status() {
    print_info "Status services:"
    docker-compose ps
    
    echo
    print_info "Akses aplikasi:"
    echo "  - Frontend: http://localhost:5173"
    echo "  - Backend API: http://localhost:3000"
    echo "  - Database: localhost:5432"
    echo "  - Redis: localhost:6379"
}

# Show logs
show_logs() {
    print_info "Menampilkan logs..."
    docker-compose logs -f
}

# Stop services
stop_services() {
    print_info "Stopping services..."
    docker-compose down
    print_success "Services berhasil dihentikan."
}

# Clean up
cleanup() {
    print_warning "Ini akan menghapus semua containers, images, dan volumes!"
    read -p "Apakah Anda yakin? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_info "Membersihkan Docker resources..."
        docker-compose down -v --rmi all
        docker system prune -f
        print_success "Cleanup selesai."
    else
        print_info "Cleanup dibatalkan."
    fi
}

# Backup database
backup_database() {
    print_info "Membuat backup database..."
    BACKUP_FILE="backup_$(date +%Y%m%d_%H%M%S).sql"
    docker-compose exec -T postgres pg_dump -U tiketcakra tiketcakra > "$BACKUP_FILE"
    print_success "Backup database disimpan ke: $BACKUP_FILE"
}

# Restore database
restore_database() {
    read -p "Masukkan path file backup: " BACKUP_FILE
    if [ -f "$BACKUP_FILE" ]; then
        print_warning "Ini akan mengganti semua data di database!"
        read -p "Apakah Anda yakin? (y/n): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            print_info "Restoring database dari $BACKUP_FILE..."
            docker-compose exec -T postgres psql -U tiketcakra tiketcakra < "$BACKUP_FILE"
            print_success "Database berhasil di-restore."
        fi
    else
        print_error "File backup tidak ditemukan: $BACKUP_FILE"
    fi
}

# Development mode
dev_mode() {
    print_info "Starting development mode..."
    docker-compose -f docker-compose.dev.yml up -d
    print_success "Development mode started."
    print_info "Akses aplikasi:"
    echo "  - Frontend: http://localhost:5173 (dengan hot reload)"
    echo "  - Backend API: http://localhost:3000"
    echo "  - Prisma Studio: http://localhost:5555"
    echo "  - Mailhog: http://localhost:8025"
}

# Main menu
show_menu() {
    echo
    print_info "=== TiketCakra Docker Management ==="
    echo "1. Setup lengkap (pertama kali)"
    echo "2. Start services"
    echo "3. Stop services"
    echo "4. Restart services"
    echo "5. Show status"
    echo "6. Show logs"
    echo "7. Development mode"
    echo "8. Backup database"
    echo "9. Restore database"
    echo "10. Cleanup (hapus semua)"
    echo "0. Exit"
    echo
}

# Main script
main() {
    check_docker
    
    if [ $# -eq 0 ]; then
        # Interactive mode
        while true; do
            show_menu
            read -p "Pilih opsi (0-10): " choice
            
            case $choice in
                1)
                    setup_env
                    build_images
                    start_services
                    setup_database
                    show_status
                    ;;
                2)
                    start_services
                    show_status
                    ;;
                3)
                    stop_services
                    ;;
                4)
                    stop_services
                    start_services
                    show_status
                    ;;
                5)
                    show_status
                    ;;
                6)
                    show_logs
                    ;;
                7)
                    dev_mode
                    ;;
                8)
                    backup_database
                    ;;
                9)
                    restore_database
                    ;;
                10)
                    cleanup
                    ;;
                0)
                    print_info "Goodbye!"
                    exit 0
                    ;;
                *)
                    print_error "Pilihan tidak valid."
                    ;;
            esac
        done
    else
        # Command line mode
        case $1 in
            "setup")
                setup_env
                build_images
                start_services
                setup_database
                show_status
                ;;
            "start")
                start_services
                show_status
                ;;
            "stop")
                stop_services
                ;;
            "restart")
                stop_services
                start_services
                show_status
                ;;
            "status")
                show_status
                ;;
            "logs")
                show_logs
                ;;
            "dev")
                dev_mode
                ;;
            "backup")
                backup_database
                ;;
            "cleanup")
                cleanup
                ;;
            *)
                echo "Usage: $0 [setup|start|stop|restart|status|logs|dev|backup|cleanup]"
                exit 1
                ;;
        esac
    fi
}

# Run main function
main "$@"