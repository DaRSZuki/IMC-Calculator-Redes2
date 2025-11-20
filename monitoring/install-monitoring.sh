#!/bin/bash

echo "🚀 Instalando stack de monitoreo..."

# 1. Añadir repositorio de Prometheus
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

# 2. Crear namespace para monitoreo
kubectl create namespace monitoring

# 3. Instalar kube-prometheus-stack (Prometheus + Grafana + AlertManager)
helm install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --set prometheus.prometheusSpec.serviceMonitorSelectorNilUsesHelmValues=false \
  --set grafana.adminPassword=admin123 \
  --set grafana.service.type=LoadBalancer

echo "✅ Instalación completada!"
echo ""
echo "📊 Para acceder a Grafana:"
echo "kubectl get svc -n monitoring prometheus-grafana"
echo ""
echo "Usuario: admin"
echo "Contraseña: admin123"
echo ""
echo "🔍 Para ver todos los servicios de monitoreo:"
echo "kubectl get all -n monitoring"