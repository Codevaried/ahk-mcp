# Module: Print() — Debug en vivo con DebugView

> Módulo del ecosistema Codevaried AHK v2.  
> Complementa a `Logger.ah2` (logging persistente); son herramientas separadas
> con propósitos distintos.

---

## Función `Print()`

Envía mensajes de depuración a DebugView, MsgBox o archivo de log, con nivel
semántico automático que controla el color en DebugView mediante prefijos de
filtro `{AHK.xxx}`.

### Firma

```ahk
Print(value?, level := "debug", title?, output := "debug", filePath := A_ScriptDir "/Print.log") -> String
```

### Parámetros

| Param      | Tipo   | Default                    | Descripción                                                                                                                    |
| ---------- | ------ | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `value`    | Any    | —                          | Valor a imprimir. Cualquier tipo: String, Integer, Array, Map, Object. Si se omite, solo se envía el título/prefijo.           |
| `level`    | String | `"debug"`                  | Nivel semántico → controla el prefijo `{AHK.xxx}` enviado a DebugView y su color.                                              |
| `title`    | String | —                          | Contexto/etiqueta. Si se omite → captura automática de `"archivo.ahk:línea"` del caller. Pasar `""` para omitir completamente. |
| `output`   | String | `"debug"`                  | Destino: `"debug"` (OutputDebug→DebugView), `"msgbox"`, `"file"`                                                               |
| `filePath` | String | `A_ScriptDir "/Print.log"` | Ruta del log cuando `output := "file"`                                                                                         |

### Retorno

`String` — la cadena formateada tal como fue enviada al destino.

### Niveles y colores en DebugView

| `level`     | Prefijo enviado | Color DebugView |
| ----------- | --------------- | --------------- |
| `"debug"`   | `{AHK.dbg}`     | Gris            |
| `"info"`    | `{AHK.inf}`     | Cyan            |
| `"pass"`    | `{AHK.pass}`    | Verde lima      |
| `"success"` | `{AHK.success}` | Verde brillante |
| `"warning"` | `{AHK.wrn}`     | Amarillo        |
| `"error"`   | `{AHK.err}`     | Rojo            |
| `"fail"`    | `{AHK.fail}`    | Rojo claro      |
| `"clean"`   | `{AHK.clean}`   | Blanco (limpio) |

Nivel desconocido → fallback a `{AHK.dbg}` + warning interno en DebugView.

### Ejemplos de uso

```ahk
Print("Iniciando módulo")
; => {AHK.dbg} Script.ahk:12  Iniciando módulo

Print("Cargado OK", "success")
; => {AHK.success} Script.ahk:13  Cargado OK

Print("Valor leído", "info", "Config")
; => {AHK.inf} Script.ahk:14 [Config] Valor leído

Print("Falló conexión", "error", "DB")
; => {AHK.err} Script.ahk:15 [DB] Falló conexión

Print([1, 2, 3], "debug", "Array")
; => {AHK.dbg} Script.ahk:16 [Array] [1, 2, 3]

Print("Guardar en log", "info", "Audit", "file")
; => escribe en Print.log: [2026-05-27 14:30:00] [INF] Script.ahk:17 [Audit] Guardar en log
```

### Comportamiento del título (v3.0)

El **caller** (`archivo.ahk:línea`) siempre está presente — es independiente del
`title`. El `title` es una etiqueta semántica opcional adicional.

```ahk
Print("msg")               ; => "Script.ahk:42  msg"        (caller, sin title)
Print("msg", "info", "X") ; => "Script.ahk:42 [X] msg"     (caller + title)
Print("msg", "info", "")  ; => "Script.ahk:42  msg"        (caller, title vacío omitido)
```

### Sanitización anti-colisión (v3.0)

Si el cuerpo o título contienen literales `{AHK.xxx}`, el punto se reemplaza por
U+2024 (ONE DOT LEADER) antes de emitir. Visualmente idéntico, no activa
filtros:

```ahk
Print("tiene {AHK.err} literal", "debug")
; => {AHK.dbg} ... tiene {AHK·err} literal   (pintado GRIS, no rojo)
```

---

## Integración con DebugView (Sysinternals)

> Instalada: v5.01 (2026-05-07). Compatibilidad de `Filters_AHK.ini` pendiente
> de verificar con la nueva UI.

**DebugView** captura las llamadas a `OutputDebug()` de AHK en tiempo real. Los
prefijos `{AHK.xxx}` son detectados por los filtros de color configurados en
`Filters_AHK.ini`.

### Ejecutable

```
C:\Users\Eloy\Documents\AutoHotkey\DebugView\dbgview64.exe
```

### Cargar filtros de color

1. Abrir `dbgview64.exe`
2. Menú **Edit → Filter/Highlight...**
3. Importar `Filters_AHK.ini` (botón Load del diálogo)

### Estructura del archivo `Filters_AHK.ini`

El formato de DebugView Filters v1.0 tiene una estructura específica de 63
líneas:

```
Línea 1:    header  "DebugView Filter Definition File v1.0"
Línea 2:    Filter 1   ← primer highlight, recibe par de color 1
Línea 3:    Include    ← regla global de inclusión (muestra solo mensajes que coincidan)
Línea 4:    Exclude    ← regla global de exclusión (oculta mensajes que coincidan)
Líneas 5-23: Filter 2-20  ← highlights 2-20, reciben pares 2-20
Líneas 24-63: 20 pares de color (bg/fg en COLORREF 0x00BBGGRR, hex sin ceros iniciales)
```

**Notas clave del formato:**

- Los colores usan **COLORREF** (0x00BBGGRR), NO RGB: `FF00` = verde (R=0,
  G=255, B=0), `FF` = rojo, `FFFF` = amarillo
- Include y Exclude son posiciones **especiales** — no reciben par de color
  propio
- Exactamente **20 pares** de color para los 20 slots de highlight
- Los slots de Include/Exclude aceptan patrones glob (`*{AHK.*}*`)

### `Filters_AHK.ini` — configuración actual

```ini
; Estructura real del archivo (referencia):
; Línea 2  → Filter 1:  *{AHK.success}*    → verde brillante (FF00)
; Línea 3  → Include:   *{AHK.*}*           → mostrar todos los mensajes AHK
; Línea 4  → Exclude:   (vacío)             → no excluir nada
; Línea 5  → Filter 2:  *{AHK.pass}*        → verde lima (FF80)
; Línea 6  → Filter 3:  *{AHK.err}*         → rojo (FF)
; Línea 7  → Filter 4:  *{AHK.fail}*        → rojo claro (8080FF)
; Línea 8  → Filter 5:  *{AHK.wrn}*         → amarillo (FFFF)
; Línea 9  → Filter 6:  *{AHK.inf}*         → cyan (FFFF00)
; Línea 10 → Filter 7:  *{AHK.dbg}*         → gris (A0A0A0)
; Línea 11 → Filter 8:  *{AHK.clean}*       → blanco (FFFFFF)
; Líneas 12-23 → Filters 9-20: vacíos
```

Artefacto:
`ams-control-center/tasks/active/ahk-remasterizacion/modules/Misc/reference/DebugView/Filters_AHK.ini`

---

## Print() vs Logger.ah2

|               | `Print()`                                          | `Logger.ah2`                      |
| ------------- | -------------------------------------------------- | --------------------------------- |
| **Propósito** | Debug en vivo                                      | Logging persistente               |
| **Destino**   | OutputDebug → DebugView                            | Archivo `.log` con rotación       |
| **Cuándo**    | Durante desarrollo/testing                         | En producción y auditoría         |
| **Niveles**   | `debug/info/pass/success/warning/error/fail/clean` | `SUCCES/ERROR/WARNING/INFO/DEBUG` |
| **Decisión**  | ✅ Conviven separados — propósitos distintos       |                                   |

---

## Dependencias de Print()

`Print()` depende de `utils/ToString.ahk` (módulo independiente reutilizable):

- **`ToString(values*)`** — convierte cualquier valor a String (variadic,
  concatena)
- **`_ToStringInternal(val, wrapper, depth)`** — recursión interna con
  protección de profundidad (maxDepth=5)

Soporte: String, Integer, Float, Array, Map, Func, Object (con `.ToString()`
propio), `unset`.

`ToString.ahk` es una primitiva sin dependencias — puede incluirse de forma
independiente en cualquier módulo (`Logger`, `DUnit`, etc.) sin arrastrar
`Print()`.

---

## Ubicación de artefactos

| Artefacto                          | Ruta                                                         |
| ---------------------------------- | ------------------------------------------------------------ |
| `Print.ahk` **canónico**           | `Lib\codevaried\dev\Print.ahk`                               |
| `Print.ahk` (workspace dev)        | `ams/.../modules/Misc/output/Print.ahk` — apunta al canónico |
| `Filters_AHK.ini` **canónico**     | `Lib\codevaried\dev\DebugView\Filters_AHK.ini`               |
| `Filters_template.ini`             | `Lib\codevaried\dev\DebugView\Filters_template.ini`          |
| `legacy\` (filtros pre-Codevaried) | `Lib\codevaried\dev\DebugView\legacy\`                       |
| `dbgview64.exe`                    | `Documents\AutoHotkey\DebugView\dbgview64.exe`               |
| `Misc.ahk` (original)              | `ams/.../modules/Misc/original/Misc.ahk`                     |

**Repo:** [github.com/Codevaried/ahk-lib](https://github.com/Codevaried/ahk-lib)
(privado)

```ahk
; Uso en cualquier script:
#Include "C:\Users\Eloy\Documents\AutoHotkey\Lib\codevaried\dev\Print.ahk"
```
