# 🕵️ The Resistance — Juego Multijugador Online

<div align="center">

![The Resistance](https://img.shields.io/badge/The%20Resistance-Game-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?style=for-the-badge&logo=socket.io)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express)

**Un juego de estrategia, engaño y deducción social para 5-10 jugadores**

🎮 [**Jugar ahora**](https://theresistance.alejandroquintana.dev)

[Descripción](#-descripción) • [Cómo jugar](#-cómo-jugar) • [Monorepo](#-monorepo) • [Puesta en marcha](#-puesta-en-marcha) • [Arquitectura](#️-arquitectura) • [Despliegue](#-despliegue)

</div>

---

## 📖 Descripción

**The Resistance** es una adaptación digital del juego de mesa de deducción social. Los jugadores se dividen en dos equipos secretos: **La Resistencia** y **Los Espías**. La Resistencia intenta completar misiones con éxito; los espías, sabotearlas sin ser descubiertos.

### 🎯 Objetivo del juego

- 🔵 **Resistencia**: completar 3 de 5 misiones
- 🔴 **Espías**: hacer fracasar 3 misiones o forzar 5 rechazos de equipo seguidos

### ✨ Características

- ✅ **Multijugador en tiempo real** con WebSockets (Socket.IO)
- ✅ **Salas con código** para jugar con amigos
- ✅ **Roles secretos** repartidos al azar y equilibrados según el número de jugadores
- ✅ **Votaciones y misiones secretas**, con rotación automática del líder
- ✅ **Reconexión automática**: si se cae la conexión, vuelves a tu partida
- 📱 **Responsive**: pensado para jugar desde el móvil

---

## 🎲 Cómo jugar

1. **Crea una sala** y comparte el código, o **únete** con el código de un amigo.
2. Cuando haya entre **5 y 10 jugadores**, el líder inicia la partida y se reparten los roles.

   | Jugadores | 5-6 | 7-8 | 9-10 |
   |-----------|:---:|:---:|:----:|
   | Espías    |  2  |  3  |  4   |

3. Cada ronda tiene tres fases:
   - 🎯 **Propuesta**: el líder elige el equipo de la misión.
   - 🗳️ **Votación**: todos aprueban o rechazan el equipo. Con 5 rechazos seguidos ganan los espías.
   - ⚔️ **Misión**: el equipo juega en secreto. La Resistencia solo puede elegir *éxito*; los espías pueden *sabotear*.
4. 🏁 Al terminar se revelan todos los roles y el resumen de las misiones.

---

## 📦 Monorepo

| App | Paquete | Qué es | Stack | Despliegue |
|-----|---------|--------|-------|------------|
| [`apps/web`](apps/web) | `@resistance/web` | Cliente del juego | React 19 · Vite 7 · React Router 7 · Tailwind 4 | ▲ Vercel |
| [`apps/api`](apps/api) | `@resistance/api` | Servidor de juego: salas, partidas y reglas | Express 5 · Socket.IO 4 | 🖥️ VPS (PM2 + nginx) |

```
resistance/
├── apps/
│   ├── api/                  # Servidor de juego
│   │   └── src/
│   │       ├── core/         # Dominio, reglas y eventos de Socket.IO
│   │       ├── services/     # Gestión de salas y partidas
│   │       └── sockets/      # Handlers de conexión, sala y juego
│   └── web/                  # Cliente
│       └── src/
│           ├── pages/        # Home, Lobby, Game, Reveal
│           ├── components/   # UI del juego
│           ├── context/      # Conexión Socket.IO y estado de la sala
│           └── hooks/
├── .github/workflows/        # CI por app y despliegue de la API
├── package.json              # npm workspaces y scripts globales
└── package-lock.json         # Un único lockfile
```

---

## 🚀 Puesta en marcha

### Requisitos

- **Node.js** 22+ (`nvm use` / `fnm use` leen el `.nvmrc`)
- **npm** 10+

### Instalación

```bash
git clone https://github.com/QuintaPe/resistance.git
cd resistance
npm install

cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

npm run dev
```

🎮 Web en `http://localhost:5173` · 🔌 servidor en `http://localhost:3000`

### 🧪 Scripts

| Comando | Qué hace |
|---------|----------|
| `npm run dev` | Arranca servidor y web a la vez |
| `npm run dev:api` / `npm run dev:web` | Arranca solo uno |
| `npm run build` | Compila las dos apps |
| `npm run check` | Typecheck + lint de todo (lo mismo que la CI) |

Para una sola app: `npm run <script> -w @resistance/web`.

---

## 🏗️ Arquitectura

```
┌──────────────────────┐          WebSocket          ┌──────────────────────┐
│   apps/web (React)   │ ◄─────────────────────────► │ apps/api (Socket.IO) │
│                      │   room:* · game:* · player:* │                      │
│  pages → components  │                             │  handlers → services │
│  SocketContext       │                             │  core/rules          │
└──────────────────────┘                             └──────────────────────┘
          ▲                                                     ▲
          │ theresistance.alejandroquintana.dev                 │ api.theresistance.alejandroquintana.dev
       ▲ Vercel                                           nginx + PM2 (VPS)
```

- El **servidor es la fuente de verdad**: valida cada acción (fase, permisos, rol) y emite el estado de la sala a todos los jugadores.
- Las salas viven **en memoria**: reiniciar el servidor termina las partidas en curso.
- Los nombres de los eventos están en `apps/api/src/core/constants/socket.events.ts` y su espejo en `apps/web/src/constants/`. Si cambias un evento, cambia los dos en el mismo PR.

📚 Más detalle en la [documentación del servidor](apps/api/BACKEND_DOCUMENTATION_FOR_AI.md) y el [README de la web](apps/web/README.md).

---

## 🌍 Despliegue

| Qué | Dónde | Cómo |
|-----|-------|------|
| 🎮 Web | [theresistance.alejandroquintana.dev](https://theresistance.alejandroquintana.dev) | Vercel, Root Directory `apps/web`, en cada push a `main` |
| 🔌 Servidor | [api.theresistance.alejandroquintana.dev](https://api.theresistance.alejandroquintana.dev) | VPS con PM2 detrás de nginx; `deploy-api.yml` al cambiar `apps/api/**` |

La **CI** (`.github/workflows/ci.yml`) ejecuta typecheck, lint y build **solo de las apps que cambian**; el job `ci-ok` es el que se marca como obligatorio.

---

## 🤝 Contribución

Lee la [guía de contribución](CONTRIBUTING.md). En resumen: rama desde `main`, commits convencionales (`feat(web): …`, `fix(api): …`), `npm run check` en verde y PR.

---

## 📄 Licencia

Proyecto bajo **Licencia de Uso No Comercial**: ver [LICENSE](LICENSE).

- ✅ **Permitido**: uso personal, educativo y académico
- ❌ **Prohibido**: uso comercial o redistribución con ánimo de lucro

---

## 🙏 Agradecimientos

- Inspirado en el juego de mesa **The Resistance** de Don Eskridge.

---

<div align="center">

**¿Te gustó el proyecto? ¡Dale una ⭐!**

Hecho con ❤️ y ☕ por [Alejandro Quintana](https://github.com/QuintaPe)

</div>
