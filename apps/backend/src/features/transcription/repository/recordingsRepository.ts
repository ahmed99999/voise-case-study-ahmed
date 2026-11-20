import { PrismaPg } from '@prisma/adapter-pg';
import { environment } from '../../../environment.ts';
import { PrismaClient } from '../../../generated/prisma/client.ts';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: environment().DATABASE_URL }) });

const summaryFields = {
    id: true,
    status: true,
    createdAt: true,
    mimeType: true,
    sizeBytes: true,
    transcriptionStartedAt: true,
} as const;

export const recordingsRepository = {
    async create(data: { storageKey: string; mimeType: string; sizeBytes: number; transcriptionStartedAt: Date }) {
        return prisma.recording.create({ data: { ...data, status: 'TRANSCRIBING' } });
    },
    async find(id: string) {
        return prisma.recording.findUnique({ where: { id } });
    },
    async list() {
        return prisma.recording.findMany({
            select: summaryFields,
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        });
    },
    async claim(id: string, startedAt: Date, expiredBefore: Date) {
        return prisma.recording.updateMany({
            where: {
                id,
                OR: [
                    { status: { in: ['UPLOADED', 'FAILED'] } },
                    { status: 'TRANSCRIBING', transcriptionStartedAt: { lte: expiredBefore } },
                ],
            },
            data: { status: 'TRANSCRIBING', transcriptionStartedAt: startedAt, errorMessage: null },
        });
    },
    async finish(id: string, startedAt: Date, result: { transcript: string } | { errorMessage: string }) {
        return prisma.recording.updateMany({
            where: { id, status: 'TRANSCRIBING', transcriptionStartedAt: startedAt },
            data: 'transcript' in result
                ? { status: 'TRANSCRIBED', transcript: result.transcript, transcriptionStartedAt: null }
                : { status: 'FAILED', errorMessage: result.errorMessage, transcriptionStartedAt: null },
        });
    },
};

export type RecordingsRepository = typeof recordingsRepository;
