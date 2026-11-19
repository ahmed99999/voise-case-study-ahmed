import { defineConfig } from 'orval';

export default defineConfig({
    transcriptions: {
        input: '../../../backend/openapi.json',
        output: {
            target: './transcriptions/generated/client.ts',
            client: 'axios',
            override: {
                mutator: {
                    path: './transcriptions/axiosInstance.ts',
                    name: 'transcriptionOrvalMutator',
                },
            },
        },
    },
});
