FROM mysql:8.0.39-debian

# Copiar script de inicialización
COPY init.sql /docker-entrypoint-initdb.d/

# Variables de entorno por defecto (se sobrescribirán en docker-compose/k8s)
ENV MYSQL_ROOT_PASSWORD=contra
ENV MYSQL_DATABASE=practice_db

# Exponer puerto
EXPOSE 3306

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD mysqladmin ping -h localhost -u root -p$MYSQL_ROOT_PASSWORD || exit 1