# Frente Istmo

Juego de estrategia militar por turnos para celular, en vertical, sobre un tablero de hexágonos. Tiene campaña de seis misiones, partida rápida contra la máquina y duelo en línea de dos jugadores.

## Cómo se juega

Cada ronda tiene tres pasos, y el color de la pantalla dice en cuál estás:

1. **Mover (azul).** Llevas tus unidades a las casillas azules. Si tocas un enemigo con mira roja, tu unidad se acomoda para atacarlo.
2. **Atacar (rojo).** Eliges a quién dispara cada unidad. El cartel muestra el daño antes de disparar.
3. **Rival.** Él mueve y ataca.

Los soldados capturan depósitos, fábricas, aeródromos y puertos. Los edificios dan fondos, y los fondos compran unidades nuevas.

## Subirlo a EasyPanel

1. Crea un servicio de tipo App con este repositorio, rama `main`.
2. Elige construir con Dockerfile.
3. Asigna un dominio con HTTPS que apunte al puerto **80** (EasyPanel arranca el programa en ese puerto).
4. Abre el dominio en el celular. El duelo en línea funciona sin configurar nada.

Para publicar un cambio, súbelo a `main` y pulsa **Deploy** en EasyPanel. En `/estado.html` se comprueba que el servidor, los sonidos y la conexión en línea responden.

## Probarlo en un computador

    npm install
    npm start

Abre http://localhost:3000

## Archivos

- `server.js`: entrega el juego y conecta a los jugadores
- `public/reglas.js`: unidades, daño, terreno, mapas, misiones y máquina rival
- `public/modelos.js`: modelos 3D, materiales, humo y fuego
- `public/tablero.js`: tablero de hexágonos y edificios
- `public/batalla.js`: escenas de batalla
- `public/juego.js`: controles, menús, fases y duelo en línea
- `public/red.js`: conexión entre jugadores
- `public/snd/`: sonidos

Los créditos y licencias están en [CREDITOS.md](CREDITOS.md).
