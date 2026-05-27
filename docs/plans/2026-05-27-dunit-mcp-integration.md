# Plan: Integración DUnit como herramienta MCP (`AHK_DUnit_Run`)

**Fecha:** 2026-05-27  
**Estado:** Pendiente — idea a evaluar  
**Rama personal:** `personal-setup`

---

## Motivación

El flujo actual (Opción A+C) permite al agente ejecutar test files de DUnit
usando `AHK_Workflow_Analyze_Fix_Run` y leer el output como texto raw. Funciona,
pero el agente debe interpretar heurísticamente el output para detectar fallos y
cobertura.

Una herramienta dedicada `AHK_DUnit_Run` devolvería resultados
**estructurados**: tests pass/fail por nombre, cobertura por módulo, errores con
mensaje. Esto haría al agente más autosuficiente en ciclos de
iterate-fix-retest.

---

## Propuesta: herramienta `AHK_DUnit_Run`

### Input

```typescript
{
  testFile: string;          // ruta absoluta al _test.ahk
  options?: string;          // flags de DUnit: "+V +Cov -F" etc.
  timeoutMs?: number;        // default: 30000
}
```

### Output estructurado

```typescript
{
  success: boolean;
  summary: {
    total: number;
    passed: number;
    failed: number;
    timeMs: number;
  }
  failures: Array<{
    testName: string; // "Test_MiClase.Test_CasoX"
    message: string; // mensaje del Assert fallido
    file?: string;
    line?: number;
  }>;
  coverage: Array<{
    className: string;
    file: string;
    pct: number;
    executed: number;
    total: number;
  }>;
  rawOutput: string; // output completo para debugging
}
```

---

## Requisitos de implementación

### Lado MCP (TypeScript)

1. Nueva herramienta `src/tools/ahk-dunit-run.ts`
2. Llama a `AHK_Run` internamente sobre el `testFile`
3. Parsea el output con regex buscando patrones emitidos por DUnit:
   - Resumen:
     `\[(OK|FAIL)\] (\d+) tests\s+\|\s+(\d+) passed\s+\|\s+(\d+) failed`
   - Fallos: `\[FAIL\] (.+?) — (.+)`
   - Cobertura: `Coverage: (.+?) → (.+?) → ([\d.]+)%\s+\((\d+)/(\d+)\)`

### Lado DUnit (AHK)

Para que el parsing sea fiable, DUnit debería emitir una **línea de resumen
estructurado** al final (formato estable, no dependiente del nivel de Verbose):

```
DUNIT_RESULT: total=40 passed=40 failed=0 time=412
DUNIT_COVERAGE: class=Test_MI_All file=MiModulo.ahk pct=97.8 exec=44 total=45
```

Esto requiere un pequeño cambio en `DUnit.ahk`: añadir un bloque de output
machine-readable al final de `RunTests()`, en paralelo al output humano
existente (no rompe compatibilidad).

### Alternativa sin modificar DUnit

Usar regex más permisivos sobre el output existente. Menos robusto ante cambios
de formato, pero no requiere tocar DUnit:

```
"[OK] N tests  |  N passed  |  N failed  |  Nms"
"Coverage: ClassName → file.ahk → N.N%  (N/N)"
```

---

## Consideraciones de acoplamiento

- La herramienta asume que `DUnit.ahk` y `Print.ahk` están incluidos en el
  `testFile` (el agente los pone en el `#Include`). El MCP no instala ni
  gestiona esas dependencias.
- Si `DUnit.ahk` no existe en la ruta incluida, AHK falla al compilar el script
  y `AHK_Run` devuelve un error — `AHK_DUnit_Run` lo captura y reporta como
  "DUnit no encontrado".
- El MCP no tiene dependencia de código de DUnit — solo invoca el ejecutable AHK
  con el test file y parsea stdout/stderr.

---

## Evaluación

| Criterio          | Valoración                                                       |
| ----------------- | ---------------------------------------------------------------- |
| Valor añadido     | Alto — el agente puede iterar tests sin leer raw text            |
| Complejidad MCP   | Baja — ~150 líneas TypeScript + regex                            |
| Complejidad DUnit | Baja-Media — añadir bloque machine-readable al final de RunTests |
| Acoplamiento MCP  | Bajo — el MCP no depende de DUnit.ahk, solo lo ejecuta           |
| Riesgo            | Bajo — fallo silencioso degradado (raw output sigue disponible)  |

**Recomendación:** implementar cuando el flujo "agente escribe tests y los itera
autónomamente" sea el caso de uso dominante. No es prioritario si el agente solo
ejecuta tests ocasionalmente con supervisión del usuario.

---

## Pasos concretos cuando se decida implementar

1. Añadir bloque machine-readable en `DUnit.ahk → RunTests()` (output extra con
   prefijo `DUNIT_RESULT:` y `DUNIT_COVERAGE:`)
2. Crear `src/tools/ahk-dunit-run.ts` con parsing de ese formato
3. Registrar en `src/index.ts` como herramienta adicional
4. Documentar en `Module_DUnit.md` la sección de uso con `AHK_DUnit_Run`
5. Añadir lesson-learned sobre la convención `DUNIT_RESULT:` en `lessons.json`
