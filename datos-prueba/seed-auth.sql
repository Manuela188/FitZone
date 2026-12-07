UPDATE usuarios SET rol = 'ADMIN' WHERE email = 'admin@fitzone.com';
UPDATE usuarios SET rol = 'ENTRENADOR' WHERE email IN ('entrenador1@fitzone.com', 'entrenador2@fitzone.com');
SELECT id, email, rol FROM usuarios;