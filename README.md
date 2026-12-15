# The Resistance

Juego multijugador online de deducción social para 5-10 jugadores: la
Resistencia contra los Espías, en tiempo real con Socket.IO.

Monorepo con npm workspaces:

| Ruta | Paquete | Qué es | Stack | Despliegue |
|---|---|---|---|---|
| [`apps/web`](apps/web) | `@resistance/web` | Cliente del juego | React 19, Vite, React Router 7, Tailwind 4, Socket.IO client | Vercel |
| [`apps/api`](apps/api) | `@resistance/api` | Servidor de juego (salas, partidas, reglas) | Express 5, Socket.IO | VPS (PM2) |

```
resistance/
├── apps/
│   ├── api/          # src/core (dominio, reglas, eventos), src/services, src/sockets
│   └── web/          # src/pages, src/components, src/context, public/
├── .github/
│   ├── workflows/    # ci.yml (por app, según lo que cambie) y deploy-api.yml
│   └── dependabot.yml
├── package.json      # workspaces y scripts globales
└── package-lock.json # un único lockfile para todo el repo
```

## Puesta en marcha

Requisitos: Node 22+ (`nvm use` / `fnm use` lee `.nvmrc`).

```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
npm run dev        # servidor en :3000 y web en :5173 a la vez
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca servidor y web en paralelo |
| `npm run dev:api` / `npm run dev:web` | Arranca solo uno |
| `npm run build` | Compila las dos apps |
| `npm run check` | Typecheck + lint de todo (lo mismo que la CI) |

Para un script de una sola app: `npm run <script> -w @resistance/web`.

## Documentación

- [README de la web](apps/web/README.md): reglas del juego, características y arquitectura del cliente.
- [Documentación del servidor](apps/api/BACKEND_DOCUMENTATION_FOR_AI.md): tipos, eventos de Socket.IO y flujo de una partida.
- [Guía de contribución](CONTRIBUTING.md) · [Changelog](apps/web/CHANGELOG.md)

## CI/CD

- **CI** (`.github/workflows/ci.yml`): en cada PR y push a `main` ejecuta
  typecheck/lint y build **solo de las apps que han cambiado**. El job `ci-ok`
  resume el resultado; es el que hay que marcar como obligatorio en la
  protección de la rama.
- **Servidor**: `deploy-api.yml` despliega al VPS cuando cambia `apps/api/**`
  en `main` (o a mano desde Actions).
- **Web**: Vercel, con *Root Directory* = `apps/web`.

## Historial

El repo se creó uniendo `resistance-back` y `resistance-front` sin perder
historial: los commits antiguos aparecen con sus rutas ya movidas a
`apps/api` y `apps/web`.

## Licencia

Licencia de uso no comercial: ver [LICENSE](LICENSE).
