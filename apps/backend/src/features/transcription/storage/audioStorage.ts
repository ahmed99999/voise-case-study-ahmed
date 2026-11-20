import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export function createAudioStorage(directory: string) {
    return {
        async save(audio: File) {
            const key = randomUUID();
            await mkdir(directory, { recursive: true, mode: 0o700 });
            const path = join(directory, key);
            try {
                await writeFile(path, new Uint8Array(await audio.arrayBuffer()), { flag: 'wx', mode: 0o600 });
            } catch (error) {
                if (!(error instanceof Error && 'code' in error && error.code === 'EEXIST')) {
                    await rm(path, { force: true });
                }
                throw error;
            }
            return key;
        },
        async read(key: string, mimeType: string) {
            const bytes = await readFile(join(directory, key));
            return new File([new Uint8Array(bytes)], key, { type: mimeType });
        },
        remove(key: string) {
            return rm(join(directory, key), { force: true });
        },
    };
}

export type AudioStorage = ReturnType<typeof createAudioStorage>;
