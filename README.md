# Mi IA Privada — App nativa para Mac

## Requisitos
- macOS 10.13 o superior
- Node.js (descarga en https://nodejs.org — versión LTS)

---

## Instalación paso a paso

### 1. Instalar Node.js
Si no lo tienes, ve a https://nodejs.org y descarga la versión LTS. Instálala normalmente.

### 2. Abrir Terminal
Puedes abrirla desde: Spotlight (Cmd+Espacio) → escribe "Terminal"

### 3. Ir a la carpeta de la app
```bash
cd ~/Desktop/mi-ia-privada
```
(o donde hayas guardado la carpeta)

### 4. Instalar dependencias
```bash
npm install
```
Espera a que termine (puede tardar 1-2 minutos)

### 5. Lanzar la app
```bash
npm start
```

¡La app se abrirá en tu escritorio!

---

## Primera vez: configurar tu API Key

1. Ve a https://console.anthropic.com y crea una cuenta gratuita
2. En la app, haz clic en "⚙ Personalizar IA" o ve a Menú → Preferencias (Cmd+,)
3. Pega tu API Key en el campo correspondiente
4. Guarda la configuración

La API key se guarda localmente en tu Mac, nunca se comparte.

---

## Crear un acceso directo en el Dock (opcional)

Para que aparezca como una app más en tu Mac:

```bash
npm run build
```

Esto genera un archivo `.dmg` en la carpeta `dist/`. Ábrelo, arrastra la app a tu carpeta Aplicaciones y ya aparecerá en tu Dock.

---

## Atajos de teclado

- **Cmd+,** — Abrir configuración
- **Enter** — Enviar mensaje
- **Shift+Enter** — Salto de línea
- **Cmd+R** — Recargar la app

---

## Preguntas frecuentes

**¿Mis conversaciones se guardan?**
Sí, localmente en tu Mac. Se guarda el historial de cada modo.

**¿Necesito internet?**
Solo para las respuestas de la IA. La interfaz funciona sin internet.

**¿Es privado?**
Completamente. Solo tú tienes acceso. La API key solo se envía a Anthropic para generar respuestas.
