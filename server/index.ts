import cors from 'cors';
import express from 'express';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Template } from '../src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'templates.json');
const PORT = Number(process.env.PORT ?? 4000);

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/templates', async (_request, response) => {
  response.json(await readTemplates());
});

app.post('/api/templates', async (request, response) => {
  const incoming = normalizeTemplate(request.body);
  const templates = await readTemplates();
  const existingIndex = templates.findIndex((template) => template.id === incoming.id);
  const now = new Date().toISOString();

  const template = incoming;
  template.updatedAt = now;

  if (existingIndex >= 0) {
    template.createdAt = templates[existingIndex].createdAt;
  } else if (!template.createdAt) {
    template.createdAt = now;
  }

  if (existingIndex >= 0) {
    templates[existingIndex] = template;
  } else {
    templates.push(template);
  }

  await writeTemplates(templates);
  response.status(existingIndex >= 0 ? 200 : 201).json(template);
});

app.delete('/api/templates/:id', async (request, response) => {
  const templates = await readTemplates();
  const nextTemplates = templates.filter((template) => template.id !== request.params.id);
  await writeTemplates(nextTemplates);
  response.status(204).send();
});

app.listen(PORT);

async function readTemplates(): Promise<Template[]> {
  try {
    const content = await readFile(DATA_FILE, 'utf8');
    return JSON.parse(content) as Template[];
  } catch {
    await writeTemplates([]);
    return [];
  }
}

async function writeTemplates(templates: Template[]): Promise<void> {
  await mkdir(__dirname, { recursive: true });
  await writeFile(DATA_FILE, `${JSON.stringify(templates, null, 2)}\n`, 'utf8');
}

function normalizeTemplate(value: unknown): Template {
  const template = value as Partial<Template>;
  const now = new Date().toISOString();

  if (!template || typeof template !== 'object' || !template.name) {
    throw new Error('Template name is required');
  }

  return {
    id: template.id || randomUUID(),
    name: template.name,
    elements: Array.isArray(template.elements) ? template.elements : [],
    canvasSize: template.canvasSize || { width: 400, height: 500 },
    backgroundColor: template.backgroundColor || '#ffffff',
    createdAt: template.createdAt || now,
    updatedAt: template.updatedAt || now
  };
}
