INSERT INTO planes (nombre, tipo, precio, duracionDias, clasesSemanales, activo) VALUES
('Plan Mensual', 'mensual', 80000.00, 30, 3, 1),
('Plan Trimestral', 'trimestral', 210000.00, 90, 4, 1),
('Plan Anual', 'anual', 720000.00, 365, 5, 1);

INSERT INTO entrenadores (usuarioId, nombre, especialidad, correo, activo) VALUES
(2, 'Carlos Ramirez', 'Spinning', 'entrenador1@fitzone.com', 1),
(3, 'Laura Gomez', 'Yoga', 'entrenador2@fitzone.com', 1);

INSERT INTO socios (documento, nombre, apellido, correo, telefono, activo, usuarioId) VALUES
('1001001001', 'Ana', 'Torres', 'socio1@fitzone.com', '3001112233', 1, 4),
('1002002002', 'Pedro', 'Martinez', 'socio2@fitzone.com', '3002223344', 1, 5),
('1003003003', 'Sofia', 'Herrera', 'socio3@fitzone.com', '3003334455', 1, 6);

INSERT INTO clases (nombre, tipo, entrenadorId, fechaHoraInicio, fechaHoraFin, cupo, estado) VALUES
('Spinning Manana', 'spinning', 1, DATE_ADD(CURDATE(), INTERVAL '1 7' DAY_HOUR), DATE_ADD(CURDATE(), INTERVAL '1 8' DAY_HOUR), 15, 'programada'),
('Yoga Tarde', 'yoga', 2, DATE_ADD(CURDATE(), INTERVAL '2 17' DAY_HOUR), DATE_ADD(CURDATE(), INTERVAL '2 18' DAY_HOUR), 10, 'programada'),
('Spinning Noche', 'spinning', 1, DATE_ADD(CURDATE(), INTERVAL '3 19' DAY_HOUR), DATE_ADD(CURDATE(), INTERVAL '3 20' DAY_HOUR), 12, 'programada');

INSERT INTO membresias (socioId, planId, fechaInicio, fechaFin, estado, precioPagado) VALUES
(1, 1, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'vigente', 80000.00),
(2, 2, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 90 DAY), 'vigente', 210000.00),
(3, 3, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 365 DAY), 'vigente', 720000.00);

INSERT INTO reservas (socioId, claseId, estado) VALUES
(1, 1, 'reservada'),
(2, 2, 'reservada'),
(3, 1, 'reservada');