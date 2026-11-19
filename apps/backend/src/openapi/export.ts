import { writeFile } from 'node:fs/promises';
import { createOpenApiDocument } from './document.ts';

const target = new URL('../../openapi.json', import.meta.url);
await writeFile(target, JSON.stringify(createOpenApiDocument(), null, 2) + '\n');
