# Module: DUnit — Framework de Testing AHK v2

> Módulo del ecosistema Codevaried AHK v2.  
> Complementa a `Print.ahk` (output con niveles semánticos); DUnit lo usa
> internamente para emitir resultados con colores en DebugView.

---

## ¿Qué es DUnit?

Framework de pruebas unitarias para AHK v2. API 100 % estática. Soporta
comparaciones estrictas y profundas, prueba de excepciones, lifecycle por
clase/método, y cálculo de **cobertura de líneas** del módulo bajo prueba.

### Dependencias

| Módulo      | Rol                                                           |
| ----------- | ------------------------------------------------------------- |
| `Print.ahk` | Output de resultados (incluye transitivamente `ToString.ahk`) |

```ahk
; Orden de includes en el test file:
#Include "ruta\a\dev\Print.ahk"
#Include "ruta\a\dev\DUnit.ahk"
```

---

## Firma principal

```ahk
DUnit.RunTests(testClasses*) -> Object
```

Ejecuta todos los métodos `Test_*` en las clases proporcionadas.

### Retorno

```ahk
{
  total,       ; número de tests ejecutados
  successes,   ; tests pasados
  errors,      ; tests fallados
  time,        ; ms totales
  output,      ; string completo del output (igual que portapapeles si CopyOutput)
  opc: { failFast, verbose, coverage, fileOutput, logFile, logRealtime },
  coverage: Map(className -> { pct, file, executed, total }),
  classTests: { successes[], errors[], notEvaluated[], total[] }
}
```

`opc.logFile` contiene la ruta efectiva usada por `+L` o `+LR` (con el default
`A_ScriptDir "\DUnit.log"` aplicado si estaba vacía). Es `""` si ambas opciones
de log estaban desactivadas.

---

## Assertions

| Assertion                          | Descripción                                              |
| ---------------------------------- | -------------------------------------------------------- |
| `Assert(cond, msg?, stackLevel?)`  | Condición genérica — pasa si `cond` es truthy            |
| `True(val, msg?)`                  | Debe ser truthy                                          |
| `False(val, msg?)`                 | Debe ser falsy                                           |
| `Equal(a, b, msg?)`                | Igualdad con coerción de tipo (`a = b`)                  |
| `NotEqual(a, b, msg?)`             | Desigualdad con coerción                                 |
| `StrictEqual(a, b, msg?)`          | Igualdad estricta (tipo + valor, sin coerción)           |
| `StrictNotEqual(a, b, msg?)`       | Desigualdad estricta                                     |
| `DeepEqual(a, b, msg?)`            | Igualdad profunda recursiva con diff legible en el error |
| `DeepNotEqual(a, b, msg?)`         | Desigualdad profunda                                     |
| `Range(val, limit1, limit2, msg?)` | `val` dentro de `[min, max]` (límites intercambiables)   |
| `Throws(fn, expectedType?, msg?)`  | `fn` debe lanzar excepción del tipo indicado             |

### Uso rápido

```ahk
DUnit.Assert(x > 0, "x debe ser positivo")
DUnit.Equal(resultado, "esperado")
DUnit.StrictEqual(Type(obj), "MiClase")
DUnit.DeepEqual(arr, [1, 2, 3])
DUnit.Throws(() => MiFuncion(-1), ValueError)
DUnit.Range(latencia, 0, 100, "latencia fuera de rango")
```

---

## Ciclo de vida por clase

```
Init()       — una vez antes de todos los tests de la clase
InitTest()   — antes de cada test individual
Test_*()     — métodos de test (nombre que empieza con "Test_")
EndTest()    — después de cada test individual
End()        — una vez al final de todos los tests de la clase
```

Solo se implementan los métodos necesarios — todos son opcionales.

```ahk
class Test_MiModulo {
    static Init() {
        ; setup global del suite
    }
    static InitTest() {
        ; reset de estado antes de cada test
    }
    static Test_CasoBasico() {
        DUnit.Equal(MiFuncion(1), "uno")
    }
    static End() {
        ; limpieza
    }
}
```

---

## Opciones — `DUnit.SetOptions()`

```ahk
DUnit.SetOptions("[+/-][V|F|C|Cov|L|LR] ...", logFile?)
```

| Flag               | Alias  | Default | Descripción                                                                 |
| ------------------ | ------ | ------- | --------------------------------------------------------------------------- |
| `V` / `Verbose`    | `+V`   | off     | Imprime también los tests exitosos                                          |
| `F` / `FailFast`   | `+F`   | off     | Detiene al primer fallo                                                     |
| `C` / `CopyOutput` | `+C`   | on      | Copia output completo al portapapeles al final                              |
| `Cov` / `Coverage` | `+Cov` | off     | Calcula cobertura de líneas del módulo bajo prueba                          |
| `L` / `LogFile`    | `+L`   | off     | Vuelca output completo a archivo al terminar, formato plano                 |
| `LR` / `LogRT`     | `+LR`  | off     | **Recomendado.** Escribe línea a línea en tiempo real con timestamp y nivel |

El segundo parámetro `logFile?` fija la ruta del archivo (compartida por `+L` y
`+LR`). Si se omite, `RunTests()` usa `A_ScriptDir "\DUnit.log"` por defecto.

```ahk
DUnit.SetOptions("+V +Cov")                      ; verbose + cobertura
DUnit.SetOptions("-F -C")                        ; sin failFast, sin portapapeles
DUnit.SetOptions("+LR", A_ScriptDir "\out.log")  ; log realtime ← recomendado
DUnit.SetOptions("+L",  A_ScriptDir "\out.log")  ; log batch al final
DUnit.SetOptions()                               ; reset a defaults
```

### `+L` vs `+LR` — cuándo usar cada uno

| Situación                                       | Opción    |
| ----------------------------------------------- | --------- |
| Iteración activa, diagnóstico de crashes        | **`+LR`** |
| El script crashea y el log queda vacío con `+L` | **`+LR`** |
| Solo archivar el resultado post-mortem          | `+L`      |
| Overhead mínimo en suites muy grandes           | `+L`      |

**`+LR` escribe cada línea en el momento** — si el script crashea a mitad, el
log contiene todo lo ocurrido hasta ese punto. `+L` escribe en bloque al final y
pierde toda la información si hay un crash.

**Formato `+LR`** (3 campos tab-separados):

```
22:08:38.123	{AHK.inf}      DUnit.ahk:167 Iniciando pruebas: Test_MiModulo
22:08:38.135	{AHK.pass}     DUnit.ahk:167 Test_CasoBasico
22:08:38.140	{AHK.success}  DUnit.ahk:167 Resultados Test_MiModulo: 3 pass, 0 fail.
```

---

## Cobertura de líneas

### Activar cobertura

```ahk
class Test_MiModulo {
    ; Opción 1 — ruta explícita al módulo bajo prueba:
    static _sourceFile := A_ScriptDir "\..\MiModulo.ahk"

    ; Opción 2 — convenio de nombre (fallback automático):
    ; Si el test se llama "Test_MiModulo.ahk", busca "MiModulo.ahk" en el mismo dir
}
```

### Ejecutar con cobertura

```ahk
DUnit.SetOptions("+Cov")
DUnit.RunTests(Test_MiModulo)
```

### Output de cobertura en DebugView

```
{AHK.inf}  Coverage: Test_MiModulo
{AHK.pass} MiModulo.ahk → 97.8%  (44/45 líneas efectivas)
```

### Líneas efectivas (denominador)

`GetScriptEffectiveLineCount()` excluye líneas no ejecutables del denominador:
comentarios, directivas `#`, líneas en blanco, llaves solitarias, cabeceras de
función/método (`Func(...) {`), etiquetas `case`/`default`, y palabras clave
estructurales (`else`, `get`, `set`, `class`). El resultado es un denominador
realista que evita cobertura artificialmente baja.

---

## Output en DebugView

DUnit emite vía `Print()` — los colores dependen del nivel:

| Evento                     | Nivel Print | Color DebugView |
| -------------------------- | ----------- | --------------- |
| Test pasado (verbose off)  | `clean`     | Blanco (limpio) |
| Test pasado (verbose on)   | `pass`      | Verde lima      |
| Test fallado               | `error`     | Rojo            |
| Resumen final (todo OK)    | `success`   | Verde brillante |
| Resumen final (hay fallos) | `fail`      | Rojo claro      |
| Cobertura OK (≥80%)        | `pass`      | Verde lima      |
| Cobertura baja (<80%)      | `warning`   | Amarillo        |

Requiere: DebugView abierto con `Filters_AHK.ini` cargado.  
Ver [`Module_Print.md`](Module_Print.md) para setup de DebugView.

---

## Ejemplo de test file completo

```ahk
#Requires AutoHotkey v2
#SingleInstance Force

#Include "..\Print.ahk"
#Include "..\DUnit.ahk"

; +LR: log realtime con timestamp y nivel — recomendado para iteración y debug de crashes
DUnit.SetOptions("+V +Cov +LR", A_ScriptDir "\MiModulo_test.log")

; ---- clase acumuladora de cobertura (opcional) ----
class Test_MI_All {
    static _sourceFile := A_ScriptDir "\..\MiModulo.ahk"
    static Test_noop() { }
}

class Test_MiModulo_Strings {
    static Test_Basico() {
        DUnit.Equal(MiFuncion("hola"), "HOLA")
    }
    static Test_Vacio() {
        DUnit.Equal(MiFuncion(""), "")
    }
}

class Test_MiModulo_Errores {
    static Test_LanzaError() {
        DUnit.Throws(() => MiFuncion(-1), ValueError)
    }
}

DUnit.RunTests(Test_MI_All, Test_MiModulo_Strings, Test_MiModulo_Errores)
```

---

## Uso con `AHK_Workflow_Analyze_Fix_Run`

El workflow existente puede ejecutar test files de DUnit directamente — no
requiere herramienta especializada.

**Flujo recomendado:**

1. El agente crea o edita el módulo y su test file con `AHK_File_Edit` /
   `AHK_File_Create`
2. El agente ejecuta el test file con `AHK_Workflow_Analyze_Fix_Run`:
   ```
   filePath: "C:\...\tests\Test_MiModulo.ahk"
   ```
3. El agente lee el output (texto raw de DebugView capturado por AHK_Run):
   - Busca `PASS` / `FAIL` / `errors: N` en el output
   - Busca líneas de cobertura `→ XX.X%`
4. El agente ajusta el código según los fallos detectados y repite

**Consejo para iteración:** activar `+LR` (log realtime) además de `+V` permite
leer el `.log` generado si el script crashea antes de mostrar el resumen final.

**Lo que el agente debe saber interpretar en el output:**

```
; Resumen final emitido por DUnit:
"[OK] 40 tests  |  40 passed  |  0 failed  |  412ms"
"[FAIL] 40 tests  |  38 passed  |  2 failed  |  389ms"
"Coverage: Test_MI_All → MiModulo.ahk → 97.8%  (44/45)"
```

**Limitación actual:** el agente lee texto raw — no hay parsing estructurado del
resultado. Para ciclos de iteración intensa, se recomienda activar `+V`
(Verbose) para ver qué test específico falló en el output.

> Ver plan futuro
> [`plans/2026-05-27-dunit-mcp-integration.md`](../../plans/2026-05-27-dunit-mcp-integration.md)  
> para
> la propuesta de herramienta `AHK_DUnit_Run` con parsing estructurado.

---

## Ubicación de artefactos

| Artefacto                    | Ruta                                                 |
| ---------------------------- | ---------------------------------------------------- |
| `DUnit.ahk` **canónico**     | `Lib\codevaried\dev\DUnit.ahk`                       |
| `DUnit_test.ahk` (self-test) | `Lib\codevaried\dev\tests\DUnit_test.ahk`            |
| `ToString_DUnit_test.ahk`    | `Lib\codevaried\utils\tests\ToString_DUnit_test.ahk` |
| `Print_test.ahk`             | `Lib\codevaried\dev\tests\Print_test.ahk`            |

```ahk
; Include canónico:
#Include "C:\Users\Eloy\Documents\AutoHotkey\Lib\codevaried\dev\Print.ahk"
#Include "C:\Users\Eloy\Documents\AutoHotkey\Lib\codevaried\dev\DUnit.ahk"
```
