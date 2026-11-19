import { z } from 'zod';

const environmentSchema = z.object({
    GROQ_API_KEY: z.string().trim().min(1),
});

export type Environment = z.infer<typeof environmentSchema>;

export function environment(): Environment {
    const result = environmentSchema.safeParse(process.env);
    if (!result.success) {
        throw new Error('Set GROQ_API_KEY in apps/backend/.env or in the server environment.');
    }
    return result.data;
}
