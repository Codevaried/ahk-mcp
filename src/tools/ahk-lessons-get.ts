import { z } from 'zod';
import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { safeParse } from '../core/validation-middleware.js';
import type { McpToolResponse } from '../types/mcp-types.js';

export const AhkLessonsGetArgsSchema = z.object({
  severity: z
    .enum(['high', 'medium', 'low', 'all'])
    .default('all')
    .describe(
      'Filtrar por severidad. "high" = pitfalls críticos que siempre hay que tener presentes'
    ),
  category: z
    .enum(['syntax', 'hotstring', 'hotkey', 'class', 'gui', 'flow', 'performance', 'other', 'all'])
    .default('all')
    .describe('Filtrar por categoría'),
  tags: z
    .array(z.string())
    .default([])
    .describe('Filtrar lecciones que contengan todos estos tags (AND)'),
  search: z
    .string()
    .optional()
    .describe('Búsqueda libre en summary, rule y context (case-insensitive)'),
  format: z
    .enum(['full', 'compact'])
    .default('full')
    .describe('full = incluye bad/good examples; compact = solo summary + rule'),
});

export type AhkLessonsGetArgs = z.infer<typeof AhkLessonsGetArgsSchema>;

export const ahkLessonsGetDefinition = {
  name: 'AHK_Lessons_Get',
  description:
    'Recupera lessons-learned sobre AHK v2 almacenadas en data/lessons.json. ' +
    'Usar antes de escribir hotstrings, hotkeys, clases o cualquier patrón de AHK v2 para comprobar si hay pitfalls conocidos. ' +
    'Filtros disponibles: severidad, categoría, tags, búsqueda libre. ' +
    'Ejemplo: AHK_Lessons_Get({ severity: "high" }) devuelve todos los pitfalls críticos.',
  inputSchema: {
    type: 'object',
    properties: {
      severity: {
        type: 'string',
        enum: ['high', 'medium', 'low', 'all'],
        description: 'Filtrar por severidad',
        default: 'all',
      },
      category: {
        type: 'string',
        enum: [
          'syntax',
          'hotstring',
          'hotkey',
          'class',
          'gui',
          'flow',
          'performance',
          'other',
          'all',
        ],
        description: 'Filtrar por categoría',
        default: 'all',
      },
      tags: {
        type: 'array',
        items: { type: 'string' },
        description: 'Tags requeridos (AND)',
        default: [],
      },
      search: {
        type: 'string',
        description: 'Búsqueda libre en summary, rule y context',
      },
      format: {
        type: 'string',
        enum: ['full', 'compact'],
        description: 'full incluye ejemplos bad/good; compact solo summary + rule',
        default: 'full',
      },
    },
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

function getLessonsPath(): string {
  const currentFile = fileURLToPath(import.meta.url);
  const toolsDir = path.dirname(currentFile);
  const srcOrDist = path.dirname(toolsDir);
  const projectRoot = path.dirname(srcOrDist);
  return path.join(projectRoot, 'data', 'lessons.json');
}

function formatLesson(lesson: Lesson, format: 'full' | 'compact'): string {
  const severityIcon =
    lesson.severity === 'high' ? '🔴' : lesson.severity === 'medium' ? '🟡' : '🟢';
  const lines: string[] = [
    `### ${severityIcon} [${lesson.id}] ${lesson.summary}`,
    `**Categoría**: ${lesson.category} | **Severidad**: ${lesson.severity} | **Descubierto**: ${lesson.discovered}`,
    `**Regla**: ${lesson.rule}`,
  ];
  if (format === 'full') {
    lines.push(`\n**❌ Incorrecto**:\n\`\`\`ahk\n${lesson.bad}\n\`\`\``);
    lines.push(`**✅ Correcto**:\n\`\`\`ahk\n${lesson.good}\n\`\`\``);
  }
  if (lesson.context) {
    lines.push(`*Contexto*: ${lesson.context}`);
  }
  if (lesson.tags.length > 0) {
    lines.push(`*Tags*: ${lesson.tags.join(', ')}`);
  }
  return lines.join('\n');
}

export class AhkLessonsGetTool {
  async execute(args: unknown): Promise<McpToolResponse> {
    const parsed = safeParse(args, AhkLessonsGetArgsSchema, 'AHK_Lessons_Get');
    if (!parsed.success) return parsed.error;

    const { severity, category, tags: rawTags, search, format: rawFormat } = parsed.data;
    const tags = rawTags ?? [];
    const format = rawFormat ?? 'full';

    const lessonsPath = getLessonsPath();
    let lessonsFile: LessonsFile;
    try {
      const raw = await fs.readFile(lessonsPath, 'utf-8');
      lessonsFile = JSON.parse(raw) as LessonsFile;
    } catch {
      return {
        content: [
          {
            type: 'text',
            text: 'No se encontró data/lessons.json. Usa AHK_Lesson_Save para guardar la primera lesson.',
          },
        ],
      };
    }

    let results = lessonsFile.lessons;

    if (severity !== 'all') {
      results = results.filter(l => l.severity === severity);
    }
    if (category !== 'all') {
      results = results.filter(l => l.category === category);
    }
    if (tags.length > 0) {
      results = results.filter(l => tags.every(t => l.tags.includes(t)));
    }
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(
        l =>
          l.summary.toLowerCase().includes(q) ||
          l.rule.toLowerCase().includes(q) ||
          (l.context ?? '').toLowerCase().includes(q)
      );
    }

    if (results.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: `No hay lessons que coincidan con los filtros aplicados.\nTotal en fichero: ${lessonsFile.lessons.length}`,
          },
        ],
      };
    }

    const header = `# AHK v2 Lessons-Learned (${results.length} resultado${results.length !== 1 ? 's' : ''})\n`;
    const body = results.map(l => formatLesson(l, format)).join('\n\n---\n\n');

    return {
      content: [
        {
          type: 'text',
          text: header + body,
        },
      ],
    };
  }
}

/**
 * Devuelve lessons de severidad alta como texto listo para inyectar en contexto.
 * Usado internamente por AHK_Context_Injector.
 */
export async function getHighSeverityLessonsText(): Promise<string> {
  const lessonsPath = getLessonsPath();
  let lessonsFile: LessonsFile;
  try {
    const raw = await fs.readFile(lessonsPath, 'utf-8');
    lessonsFile = JSON.parse(raw) as LessonsFile;
  } catch {
    return '';
  }

  const highLessons = lessonsFile.lessons.filter(l => l.severity === 'high');
  if (highLessons.length === 0) return '';

  const lines = [
    '## ⚠️ AHK v2 Pitfalls Conocidos (Severidad Alta)',
    '',
    'Los siguientes pitfalls han sido documentados en sesiones anteriores. **Evítalos activamente.**',
    '',
    ...highLessons.map(l =>
      [
        `### 🔴 ${l.summary}`,
        `**Regla**: ${l.rule}`,
        `**❌ Incorrecto**: \`${l.bad.replace(/\n/g, ' ')}\``,
        `**✅ Correcto**:\n\`\`\`ahk\n${l.good}\n\`\`\``,
      ].join('\n')
    ),
  ];

  return lines.join('\n');
}
