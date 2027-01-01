# Frente Istmo

Juego de estrategia militar por turnos para celular, en vertical, sobre un tablero de hexágonos. Tiene campaña de nueve misiones, siete mapas, batalla contra la máquina, duelo en línea y duelo de dos personas en el mismo celular.

**Jugar:** https://istmo.axg25.com

## Cómo se juega

Cada ronda tiene tres pasos, y el color de la pantalla dice en cuál estás:

1. **Mover (azul).** Llevas tus unidades a las casillas azules. Si tocas un enemigo con mira roja, tu unidad se acomoda para atacarlo.
2. **Atacar (rojo).** Eliges a quién dispara cada unidad. El cartel muestra el daño antes de disparar.
3. **Rival.** Él mueve y ataca.

Los soldados capturan depósitos, fábricas, aeródromos y puertos. Los edificios dan fondos, y los fondos compran unidades nuevas, que salen a una casilla libre de al lado. Al tocar cualquier tropa se ve contra qué es fuerte y contra qué es débil.

### Transportes

- **Transporte** y **carguero** llevan una tropa de soldados, por tierra y por aire.
- **Barcaza** lleva dos tropas de tierra, incluidos tanques, por agua. También puede llevar un transporte con sus soldados adentro.
- Para subir una tropa, tócala y luego toca el transporte con borde verde. Para bajarla, toca el transporte y elige Bajar. Si destruyen el transporte, se pierde lo que lleva.

Cada bando puede tener hasta 12 tropas en el mapa. Las que van dentro de un transporte no cuentan.

### Reloj del duelo

En los duelos, en línea o en el mismo celular, cada jugador tiene un minuto para mover y otro para atacar. Arriba se ve cuánto le queda a cada uno. Si se acaba, el turno pasa con lo que ya se ordenó. El reloj se detiene mientras se ve una batalla propia. En línea, si el rival deja de responder después de que se le acaba el tiempo, aparece la opción de ganar por tiempo.

La X cierra los avisos y la descripción de la tropa sin perder la selección.

Si una tropa tapa a otra, toca su número o toca dos veces el mismo punto para pasar a la de atrás.

## Invitar y jugar sin internet

- **Invitar:** en Duelo en línea, Crear sala muestra un código QR. Quien lo escanea entra directo a la sala. También se puede enviar el enlace.
- **Sin internet:** después de abrirlo una vez con conexión, el juego queda guardado en el celular. Funcionan la campaña, la batalla y "Dos en este celular". Cada despliegue se descarga solo la próxima vez que se abre con internet.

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
- `arte/`: modelos 3D hechos con Blender desde Python (tropas, transportes, edificios y lugares de cada mapa)
- `public/arte.js`: los modelos ya exportados. Se genera, no se edita a mano
- `public/modelos.js`: lee los modelos, los pinta con el color de cada bando y dibuja contornos, humo y fuego
- `public/tablero.js`: tablero de hexágonos y edificios
- `public/batalla.js`: escenas de batalla
- `public/juego.js`: controles, menús, fases y duelo en línea
- `public/red.js`: conexión entre jugadores
- `public/qr.js`: generador del código QR
- `public/sw.js`: guarda el juego para usarlo sin internet
- `public/lib/`: three.js y tipos de letra
- `public/snd/`: sonidos

Para volver a exportar los modelos: `pip install bpy numpy` y `python arte/genera.py`.

Si cambian las reglas (`reglas.js`), sube en uno la constante `V`: así dos celulares con versiones distintas no entran a la misma sala.

Los créditos y licencias están en [CREDITOS.md](CREDITOS.md).
