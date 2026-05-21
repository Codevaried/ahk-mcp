import { z } from 'zod';
import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { safeParse } from '../core/validation-middleware.js';
import type { McpToolResponse } from '../types/mcp-types.js';

export const AhkLessonSaveArgsSchema = z.object({
  summary: z.string().min(1).describe('Resumen de una línea del pitfall o lesson'),
  rule: z
    .string()
    .min(1)
    .describe('Regla completa: qué hace AHK v2, por qué es un pitfall, cómo evitarlo'),
  bad: z.string().describe('Ejemplo de código incorrecto'),
  good: z.string().describe('Ejemplo de código correcto'),
  category: z
    .enum(['syntax', 'hotstring', 'hotkey', 'class', 'gui', 'flow', 'performance', 'other'])
    .describe('Categoría del pitfall'),
  severity: z
    .enum(['high', 'medium', 'low'])
    .describe('high = inyectar siempre al trabajar con AHK; medium/low = solo bajo demanda'),
  tags: z
    .array(z.string())
    .default([])
    .describe('Tags para filtrado (ej: ["hotstring", "send", "block"])'),
  context: z.string().optional().describe('Contexto en que se descubrió (proyecto, fase, etc.)'),
});

export type AhkLessonSaveArgs = z.infer<typeof AhkLessonSaveArgsSchema>;

export const ahkLessonSaveDefinition = {
  name: 'AHK_Lesson_Save',
  description:
    'Guarda una lesson-learned (pitfall, bug fix, sintaxis correcta) sobre AHK v2 en el fichero persistente data/lessons.json. ' +
    'Usar cuando se descubre un error de sintaxis, un comportamiento inesperado o una regla no obvia de AHK v2 que no debería repetirse en futuras sesiones. ' +
    'Ejemplos de uso: después de corregir un hotstring que devolvía texto literal en lugar de ejecutar código; al encontrar que un patrón de v1 no funciona en v2.',
  inputSchema: {
    type: 'object',
    properties: {
      summary: {
        type: 'string',
        description: 'Resumen de una línea del pitfall o lesson',
      },
      rule: {
        type: 'string',
        description: 'Regla completa: qué hace AHK v2, por qué es un pitfall, cómo evitarlo',
      },
      bad: {
        type: 'string',
        description: 'Ejemplo de código incorrecto',
      },
      good: {
        type: 'string',
        description: 'Ejemplo de código correcto',
      },
      category: {
        type: 'string',
        enum: ['syntax', 'hotstring', 'hotkey', 'class', 'gui', 'flow', 'performance', 'other'],
        description: 'Categoría del pitfall',
      },
      severity: {
        type: 'string',
        enum: ['high', 'medium', 'low'],
        description: 'high = inyectar siempre al trabajar con AHK; medium/low = solo bajo demanda',
      },
      tags: {
        type: 'array',
        items: { type: 'string' },
        description: 'Tags para filtrado',
        default: [],
      },
      context: {
        type: 'string',
        description: 'Contexto en que se descubrió (opcional)',
      },
    },
    required: ['summary', 'rule', 'bad', 'good', 'category', 'severity'],
  },
};

interface Lesson {
  id: string;
  category: string;
  severity: string;
  summary: string;
  rule: string;
  bad: string;
  good: string;
  discovered: string;
  context?: string;
  tags: string[];
}

interface LessonsFile {
  version: string;
  lessons: Lesson[];
}

function toKebabId(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60);
}

function getLessonsPath(): string {
  const currentFile = fileURLToPath(import.meta.url);
  const toolsDir = path.dirname(currentFile);
  const srcOrDist = path.dirname(toolsDir);
  const projectRoot = path.dirname(srcOrDist);
  return path.join(projectRoot, 'data', 'lessons.json');
}

export class AhkLessonSaveTool {
  async execute(args: unknown): Promise<McpToolResponse> {
    const parsed = safeParse(args, AhkLessonSaveArgsSchema, 'AHK_Lesson_Save');
    if (!parsed.success) return parsed.error;

    const { summary, rule, bad, good, category, severity, tags, context } = parsed.data;

    const lessonsPath = getLessonsPath();

    let lessonsFile: LessonsFile = { version: '1.0', lessons: [] };
    try {
      const raw = await fs.readFile(lessonsPath, 'utf-8');
      lessonsFile = JSON.parse(raw) as LessonsFile;
    } catch {
      // Fichero no existe todavía — empezar vacío
    }

    const baseId = toKebabId(summary);
    const existingIds = new Set(lessonsFile.lessons.map(l => l.id));
    let id = baseId;
    let counter = 2;
    while (existingIds.has(id)) {
      id = `${baseId}-${counter++}`;
    }

    const lesson: Lesson = {
      id,
      category,
      severity,
      summary,
      rule,
      bad,
      good,
      discovered: new Date().toISOString().slice(0, 10),
      ...(context ? { context } : {}),
      tags: tags ?? [],
    };

    lessonsFile.lessons.push(lesson);

    await fs.writeFile(lessonsPath, JSON.stringify(lessonsFile, null, 2), 'utf-8');

    return {
      content: [
        {
          type: 'text',
          text:
            `✅ Lesson guardada con id \`${id}\`\n\n` +
            `**Categoría**: ${category} | **Severidad**: ${severity}\n` +
            `**Resumen**: ${summary}\n\n` +
            `**Regla**: ${rule}\n\n` +
            `**❌ Incorrecto**:\n\`\`\`ahk\n${bad}\n\`\`\`\n\n` +
            `**✅ Correcto**:\n\`\`\`ahk\n${good}\n\`\`\`\n\n` +
            `Total lessons en fichero: ${lessonsFile.lessons.length}`,
        },
      ],
    };
  }
}
