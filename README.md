# Calculadora de IMC - Proyecto Kubernetes

Aplicación web para calcular el Índice de Masa Corporal (IMC) desplegada en Kubernetes con alta disponibilidad, practica de Redes2 y programacion web David Ruiz. 
Universidad Mesoamericana 

## Tecnologías Utilizadas

- **Backend:** Node.js 18 con Express
- **Frontend:** HTML5, CSS3, JavaScript Vanilla, Nginx
- **Base de Datos:** MySQL 8.0.39
- **Contenedorización:** Docker
- **Orquestación:** Kubernetes (DigitalOcean DOKS)
- **Registry:** DigitalOcean Container Registry
- **Monitoreo:** Prometheus + Grafana

## Arquitectura
```
[Usuario] 
   ↓
[LoadBalancer (DigitalOcean)]
   ↓
[Frontend (Nginx) - 2 réplicas]
   ↓
[Backend (Node.js) - 2 réplicas]
   ↓
[MySQL Database - 1 réplica + PVC]
```

## Requisitos Previos

- Docker instalado
- Cuenta de DigitalOcean con crédito
- `kubectl` instalado
- `doctl` instalado (DigitalOcean CLI)

## Instalación Local con Docker Compose

### 1. Clonar el repositorio
```bash
git clone <tu-repositorio>
cd proyecto-imc-k8s
```

### 2. Construir y levantar los servicios
```bash
docker-compose build
docker-compose up -d
```

### 3. Verificar que los servicios estén corriendo
```bash
docker-compose ps
docker-compose logs -f
```

### 4. Acceder a la aplicación

- Frontend: http://localhost
- Backend API: http://localhost:3000/api
- Health Check: http://localhost:3000/api/health

### 5. Detener los servicios
```bash
docker-compose down
# Para eliminar también los volúmenes:
docker-compose down -v
```

## Despliegue en DigitalOcean Kubernetes

### Paso 1: Preparar Imágenes Docker
```bash
# Construir imágenes
docker-compose build

# Taggear para DOCR (reemplazar TU-REGISTRY con tu nombre de registry)
docker tag proyecto-imc-k8s-backend registry.digitalocean.com/TU-REGISTRY/imc-backend:v1.0
docker tag proyecto-imc-k8s-frontend registry.digitalocean.com/TU-REGISTRY/imc-frontend:v1.0
docker tag proyecto-imc-k8s-db registry.digitalocean.com/TU-REGISTRY/imc-mysql:v1.0
```

### Paso 2: Autenticar con DigitalOcean Container Registry
```bash
doctl registry login
```

### Paso 3: Subir imágenes a DOCR
```bash
docker push registry.digitalocean.com/TU-REGISTRY/imc-backend:v1.0
docker push registry.digitalocean.com/TU-REGISTRY/imc-frontend:v1.0
docker push registry.digitalocean.com/TU-REGISTRY/imc-mysql:v1.0
```

### Paso 4: Crear Kubernetes Cluster

Desde la consola de DigitalOcean:
1. Ir a Kubernetes → Create Cluster
2. Configurar:
   - Región: NYC1 o la más cercana
   - Node Pool: 2-3 nodos de 2 vCPUs / 4GB RAM
   - Nombre: `imc-k8s-cluster`

### Paso 5: Configurar kubectl
```bash
# Descargar kubeconfig
doctl kubernetes cluster kubeconfig save imc-k8s-cluster

# Verificar conexión
kubectl get nodes
```

### Paso 6: Crear Secret para DOCR
```bash
kubectl create secret docker-registry docr-secret \
  --docker-server=registry.digitalocean.com \
  --docker-username=<tu-token> \
  --docker-password=<tu-token>
```

### Paso 7: Actualizar archivos YAML

Editar los archivos en `k8s/` y reemplazar `TU-REGISTRY` con el nombre real de tu registry.

### Paso 8: Desplegar en Kubernetes
```bash
# Aplicar configuraciones en orden
kubectl apply -f k8s/mysql-secret.yaml
kubectl apply -f k8s/mysql-pvc.yaml
kubectl apply -f k8s/mysql-deployment.yaml
kubectl apply -f k8s/mysql-service.yaml

# Esperar a que MySQL esté listo
kubectl wait --for=condition=ready pod -l app=mysql --timeout=120s

# Desplegar backend
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml

# Desplegar frontend
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml
```

### Paso 9: Obtener IP del LoadBalancer
```bash
kubectl get service frontend-service

# Esperar hasta que aparezca EXTERNAL-IP
# Luego acceder a: http://<EXTERNAL-IP>
```

## Monitoreo con Prometheus y Grafana

### Instalar usando Helm
```bash
# Instalar Helm
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash

# Agregar repositorio
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

# Instalar stack de monitoreo
kubectl create namespace monitoring
helm install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --set grafana.adminPassword=admin123
```

### Acceder a Grafana
```bash
# Port forward
kubectl port-forward -n monitoring svc/prometheus-grafana 3001:80

# Acceder en: http://localhost:3001
# Usuario: admin
# Password: admin123
```

## Comandos Útiles

### Docker Compose
```bash
# Ver logs
docker-compose logs -f [servicio]

# Reconstruir un servicio
docker-compose up -d --build [servicio]

# Ver estado
docker-compose ps
```

### Kubernetes
```bash
# Ver todos los recursos
kubectl get all

# Ver pods
kubectl get pods
kubectl get pods -w  # Watch mode

# Ver logs de un pod
kubectl logs <nombre-pod>
kubectl logs -f <nombre-pod>  # Follow mode

# Describir un recurso
kubectl describe pod <nombre-pod>

# Ejecutar comando en un pod
kubectl exec -it <nombre-pod> -- /bin/bash

# Ver servicios
kubectl get services

# Ver deployments
kubectl get deployments

# Escalar deployment
kubectl scale deployment/backend-deployment --replicas=3

# Ver estado de rollout
kubectl rollout status deployment/backend-deployment

# Ver historial de rollouts
kubectl rollout history deployment/backend-deployment

# Rollback
kubectl rollout undo deployment/backend-deployment
```

## Actualizar la Aplicación

### 1. Hacer cambios en el código

### 2. Rebuild y push nueva versión
```bash
# Backend
docker build -t registry.digitalocean.com/TU-REGISTRY/imc-backend:v1.1 ./backend
docker push registry.digitalocean.com/TU-REGISTRY/imc-backend:v1.1

# Frontend
docker build -t registry.digitalocean.com/TU-REGISTRY/imc-frontend:v1.1 ./frontend
docker push registry.digitalocean.com/TU-REGISTRY/imc-frontend:v1.1
```

### 3. Actualizar deployment
```bash
kubectl set image deployment/backend-deployment \
  backend=registry.digitalocean.com/TU-REGISTRY/imc-backend:v1.1

kubectl set image deployment/frontend-deployment \
  frontend=registry.digitalocean.com/TU-REGISTRY/imc-frontend:v1.1
```

### 4. Monitorear el rollout
```bash
kubectl rollout status deployment/backend-deployment
kubectl get pods -w
```

## Testing de Alta Disponibilidad

### Eliminar un pod para probar HA
```bash
# Ver pods corriendo
kubectl get pods

# Eliminar un pod del backend
kubectl delete pod <nombre-pod-backend>

# Verificar que se crea automáticamente uno nuevo
kubectl get pods -w

# La aplicación debe seguir funcionando sin interrupción
```

## Endpoints de la API

- `GET /api` - Información de la API
- `GET /api/health` - Health check
- `POST /api/imc` - Calcular y guardar IMC
- `GET /api/imc` - Obtener historial (últimos 20)
- `GET /api/imc/:id` - Obtener registro específico
- `GET /api/