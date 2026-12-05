# Demostración de cámara WebRTC (con consentimiento)

## Qué hace
- La página principal genera un código aleatorio de sesión.
- El primer celular abre el enlace de emisor y pulsa **Iniciar y compartir**.
- El navegador muestra su solicitud normal de permiso para cámara/micrófono.
- El segundo celular abre el enlace receptor con el mismo código.
- El emisor puede detener la cámara en cualquier momento.

## Requisitos
- Node.js 18 o superior.
- Un alojamiento con HTTPS para usar cámara en celulares.
- Para redes restrictivas o conexiones entre distintas redes, configura un servidor TURN (por ejemplo, coturn). El servidor STUN incluido es solo para pruebas y no garantiza conexión en todas las redes.

## Ejecutar localmente
```bash
npm install
npm start
```
Abre `http://localhost:3000` en el mismo dispositivo para pruebas locales. Para probar desde dos celulares, publica la aplicación detrás de HTTPS y un proxy inverso como Nginx.

## Publicar en un VPS
1. Copia la carpeta del proyecto al VPS.
2. Instala Node.js 18+.
3. Ejecuta `npm install` y `npm start`.
4. Configura Nginx como proxy inverso hacia `127.0.0.1:3000`.
5. Activa HTTPS con un certificado válido.
6. Abre la página principal en ambos celulares, usa el mismo código y elige emisor/receptor.

## Límites de esta demo
Es una base educativa, no un servicio endurecido para producción. No almacena video. No oculta el uso de cámara ni evita los permisos del navegador. Usa solo con participantes informados y autorizados. Para producción agrega autenticación, límites de frecuencia, códigos de un solo uso y TURN.
