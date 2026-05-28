# Setup local — personal-setup

Pasos después de clonar o hacer `git pull` en un equipo nuevo.

## 1. Instalar dependencias y compilar

```bash
pnpm install
pnpm run build
```

> `pnpm-workspace.yaml` (gitignoreado) gestiona la aprobación de esbuild. Si
> `pnpm run build` falla con `ERR_PNPM_IGNORED_BUILDS`, crea ese archivo:
>
> ```bash
> printf 'allowBuilds:\n  esbuild: true\n' > pnpm-workspace.yaml
> pnpm install && pnpm run build
> ```

## 2. Configurar rutas de máquina

```bash
cp .mcp.json.example .mcp.json
```

Editar `.mcp.json` con las rutas reales del equipo:

| Placeholder                  | Windows (oficina ANA)                                                | macOS/Linux     |
| ---------------------------- | -------------------------------------------------------------------- | --------------- |
| `<path-to-node.exe>`         | `C:\Program Files\nodejs\node.exe`                                   | `$(which node)` |
| `<path-to-ahk-mcp-personal>` | `C:\Users\ANA\Documents\E-COMMERCE\repos\ahk-mcp-personal`           | ruta del clone  |
| `<path-to-AutoHotkey64.exe>` | `C:\Users\ANA\AppData\Local\Programs\AutoHotkey\v2\AutoHotkey64.exe` | N/A en macOS    |

> `.mcp.json` está en `.gitignore` — nunca se commitea.

## 3. Activar el MCP en los workspaces deseados

En cada repo donde quieras usar el servidor, copia el mismo `.mcp.json` (o crea
un enlace) en su raíz. Añade `.mcp.json` al `.gitignore` de ese repo.

Workspaces activos en la oficina (ANA):

- `iboards-data`
- `ahk-script` (`Documents/ahk`)
- este repo (`ahk-mcp-personal`)

## 4. Verificar

```bash
node dist/index.js --version 2>/dev/null || node dist/index.js &
```

O simplemente abre Claude Code en cualquiera de los workspaces configurados — el
servidor arranca automáticamente.

## Reconstruir tras cambios de código

```bash
pnpm run build
```

## Notas

- `node_modules/` y `dist/` están en `.gitignore` — no se trackean.
- `pnpm-lock.yaml` y `pnpm-workspace.yaml` también en `.gitignore` (upstream usa
  npm).
- Para usar npm real: `npm_true run build` (alias en `.bashrc` de este entorno).
