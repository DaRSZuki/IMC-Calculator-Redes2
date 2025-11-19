-- Crear base de datos si no existe
CREATE DATABASE IF NOT EXISTS practice_db;
USE practice_db;

-- Crear tabla de registros de IMC
CREATE TABLE IF NOT EXISTS imc_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    peso DECIMAL(5,2) NOT NULL,
    altura DECIMAL(5,2) NOT NULL,
    imc DECIMAL(4,2) NOT NULL,
    clasificacion VARCHAR(50) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_fecha (fecha_registro),
    INDEX idx_clasificacion (clasificacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertar datos de ejemplo para testing
INSERT INTO imc_records (nombre, peso, altura, imc, clasificacion) VALUES
('Juan Pérez', 70.5, 175.0, 23.02, 'Normal'),
('María García', 65.0, 160.0, 25.39, 'Sobrepeso'),
('Carlos López', 85.0, 180.0, 26.23, 'Sobrepeso'),
('Ana Martínez', 55.0, 165.0, 20.20, 'Normal'),
('Pedro Rodríguez', 95.0, 175.0, 31.02, 'Obesidad');

-- Verificar datos insertados
SELECT 'Tabla imc_records creada exitosamente con datos de ejemplo' AS mensaje;
SELECT COUNT(*) AS total_registros FROM imc_records;