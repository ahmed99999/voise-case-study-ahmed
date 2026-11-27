export const audioExtensions = {
    'audio/webm': 'webm',
    'audio/mp4': 'mp4',
    'audio/ogg': 'ogg',
} as const;

export function getAudioExtension(mimeType: string) {
    const type = mimeType.split(';')[0].toLowerCase();
    return Object.hasOwn(audioExtensions, type) ? audioExtensions[type as keyof typeof audioExtensions] : undefined;
}
