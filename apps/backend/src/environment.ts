import { z } from 'zod';

const environmentSchema = z.object({
    GROQ_API_KEY: z.string().trim().min(1),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    RECORDINGS_DIRECTORY: z.string().trim().min(1).default('./data/recordings'),
});

export type Environment = z.infer<typeof environmentSchema>;

export function environment(): Environment {
    const result = environmentSchema.safeParse(process.env);
    if (!result.success) {
        const keys = result.error.issues.map(issue => issue.path.join('.')).join(', ');
        throw new Error(`Check these settings in apps/backend/.env: ${keys}`);
    }
    return result.data;
}
