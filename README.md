# Frente Istmo

Juego de estrategia por turnos con duelo en línea.

## Subirlo a EasyPanel

1. Crea un servicio de tipo App con este código (GitHub o archivo).
2. Elige construir con Dockerfile.
3. Puerto: 3000. Asigna un dominio con HTTPS.
4. Abre el dominio en el celular. El duelo en línea funciona solo, sin configurar nada.

## Probarlo en un computador

    npm install
    npm start

Abre http://localhost:3000

## Archivos

- `server.js`: entrega el juego y conecta a los jugadores
- `public/reglas.js`: unidades, daño, terreno, mapas, misiones y máquina rival
- `public/tablero.js`: tablero de hexágonos
- `public/batalla.js`: escenas de batalla
- `public/juego.js`: controles, menús y duelo en línea
