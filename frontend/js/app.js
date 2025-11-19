// Configuración de la API
const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api' 
    : '/api';

// Elementos del DOM
const form = document.getElementById('imc-form');
const resultadoDiv = document.getElementById('resultado');
const imcNumero = document.getElementById('imc-numero');
const clasificacionTexto = document.getElementById('clasificacion-texto');
const historialBody = document.getElementById('historial-body');
const btnRefresh = document.getElementById('btn-refresh');
const loadingDiv = document.getElementById('loading');
const noDataDiv = document.getElementById('no-data');
const connectionStatus = document.getElementById('connection-status');
const notificationDiv = document.getElementById('notification');

// Estado de la aplicación
let isConnected = false;

// Verificar conexión al cargar
window.addEventListener('DOMContentLoaded', () => {
    checkConnection();
    loadHistorial();
});

// Verificar estado del servidor
async function checkConnection() {
    try {
        const response = await fetch(`${API_URL}/health`);
        const data = await response.json();
        
        isConnected = data.status === 'healthy';
        updateConnectionStatus(isConnected);
        
    } catch (error) {
        console.error('Error al verificar conexión:', error);
        isConnected = false;
        updateConnectionStatus(false);
    }
}

// Actualizar indicador de conexión
function updateConnectionStatus(connected) {
    if (connected) {
        connectionStatus.classList.add('connected');
        connectionStatus.classList.remove('disconnected');
        connectionStatus.querySelector('.status-text').textContent = 'Conectado';
    } else {
        connectionStatus.classList.add('disconnected');
        connectionStatus.classList.remove('connected');
        connectionStatus.querySelector('.status-text').textContent = 'Desconectado';
    }
}

// Manejar envío del formulario
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!isConnected) {
        showNotification('No hay conexión con el servidor', 'error');
        return;
    }
    
    const formData = {
        nombre: document.getElementById('nombre').value.trim(),
        peso: parseFloat(document.getElementById('peso').value),
        altura: parseFloat(document.getElementById('altura').value)
    };
    
    // Validación adicional
    if (formData.peso <= 0 || formData.altura <= 0) {
        showNotification('Peso y altura deben ser valores positivos', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/imc`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        if (!response.ok) {
            throw new Error('Error al calcular IMC');
        }
        
        const data = await response.json();
        
        // Mostrar resultado
        mostrarResultado(data);
        
        // Recargar historial
        loadHistorial();
        
        // Limpiar formulario
        form.reset();
        
        showNotification('IMC calculado exitosamente', 'success');
        
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error al calcular IMC. Intenta nuevamente.', 'error');
    }
});

// Mostrar resultado del cálculo
function mostrarResultado(data) {
    imcNumero.textContent = data.imc;
    clasificacionTexto.textContent = data.clasificacion;
    clasificacionTexto.className = 'badge';
    
    // Agregar clase según clasificación
    const clasificacion = data.clasificacion.toLowerCase().replace(' ', '-');
    clasificacionTexto.classList.add(clasificacion);
    
    // Mostrar div de resultado
    resultadoDiv.classList.remove('hidden');
    
    // Scroll suave al resultado
    resultadoDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Cargar historial
async function loadHistorial() {
    loadingDiv.classList.remove('hidden');
    noDataDiv.classList.add('hidden');
    
    try {
        const response = await fetch(`${API_URL}/imc`);
        
        if (!response.ok) {
            throw new Error('Error al cargar historial');
        }
        
        const data = await response.json();
        
        if (data.records && data.records.length > 0) {
            renderHistorial(data.records);
        } else {
            historialBody.innerHTML = '';
            noDataDiv.classList.remove('hidden');
        }
        
    } catch (error) {
        console.error('Error al cargar historial:', error);
        historialBody.innerHTML = '';
        showNotification('Error al cargar historial', 'error');
    } finally {
        loadingDiv.classList.add('hidden');
    }
}

// Renderizar tabla de historial
function renderHistorial(records) {
    historialBody.innerHTML = '';
    
    records.forEach(record => {
        const row = document.createElement('tr');
        
        const fecha = new Date(record.fecha_registro);
        const fechaFormateada = fecha.toLocaleString('es-GT', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const clasificacion = record.clasificacion.toLowerCase().replace(' ', '-');
        
        row.innerHTML = `
            <td><strong>${escapeHtml(record.nombre)}</strong></td>
            <td>${record.peso}</td>
            <td>${record.altura}</td>
            <td><strong>${record.imc}</strong></td>
            <td><span class="badge ${clasificacion}">${record.clasificacion}</span></td>
            <td>${fechaFormateada}</td>
        `;
        
        historialBody.appendChild(row);
    });
}

// Escape HTML para prevenir XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Mostrar notificación
function showNotification(message, type = 'success') {
    const notificationMessage = document.getElementById('notification-message');
    notificationMessage.textContent = message;
    
    notificationDiv.className = `notification ${type}`;
    notificationDiv.classList.remove('hidden');
    
    setTimeout(() => {
        notificationDiv.classList.add('hidden');
    }, 3000);
}

// Botón de refrescar historial
btnRefresh.addEventListener('click', () => {
    loadHistorial();
    showNotification('Historial actualizado', 'success');
});

// Verificar conexión periódicamente
setInterval(checkConnection, 30000); // Cada 30 segundos