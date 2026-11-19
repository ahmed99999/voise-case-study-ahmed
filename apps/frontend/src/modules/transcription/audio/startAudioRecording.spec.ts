import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { test } from 'node:test';
import { startAudioRecording } from './startAudioRecording.ts';

Object.defineProperty(globalThis, 'window', { value: globalThis });

class MockMediaRecorder {
    static isTypeSupported(type: string) {
        return type === 'audio/webm';
    }

    state = 'inactive';
    mimeType = 'audio/webm';
    ondataavailable?: (event: { data: Blob }) => void;
    onstop?: () => void;

    start() {
        this.state = 'recording';
    }

    stop() {
        this.state = 'inactive';
        queueMicrotask(() => {
            this.ondataavailable?.({ data: new Blob(['last audio chunk']) });
            this.onstop?.();
        });
    }
}

Object.defineProperty(globalThis, 'MediaRecorder', { value: MockMediaRecorder });

type MockStream = { getTracks: () => { stop: () => void }[] };

function mockMicrophone(getStream: () => Promise<MockStream>) {
    Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: { getUserMedia: getStream },
    });
}

test('stop collects the final chunk and releases the microphone', async t => {
    const stopTrack = t.mock.fn();
    mockMicrophone(async () => ({ getTracks: () => [{ stop: stopTrack }] }));
    const statuses: string[] = [];
    const session = startAudioRecording({ onStatusChange: status => statuses.push(status) });
    await setImmediate();

    session.stop();
    const file = await session.finished;

    assert.ok(file);
    assert.equal(file.type, 'audio/webm');
    assert.equal(await file.text(), 'last audio chunk');
    assert.deepEqual(statuses, ['recording', 'stopping']);
    assert.equal(stopTrack.mock.callCount(), 1);
});

test('disposing an active session releases the microphone without returning a file', async t => {
    const stopTrack = t.mock.fn();
    mockMicrophone(async () => ({ getTracks: () => [{ stop: stopTrack }] }));
    const session = startAudioRecording({ onStatusChange() {} });
    await setImmediate();

    session.dispose();

    assert.equal(await session.finished, undefined);
    assert.equal(stopTrack.mock.callCount(), 1);
});

test('disposing while permission is pending releases a stream granted later', async t => {
    const stopTrack = t.mock.fn();
    mockMicrophone(async () => {
        await setImmediate();
        return { getTracks: () => [{ stop: stopTrack }] };
    });
    const onStatusChange = t.mock.fn();
    const session = startAudioRecording({ onStatusChange });

    session.dispose();

    assert.equal(await session.finished, undefined);
    assert.equal(onStatusChange.mock.callCount(), 0);
    assert.equal(stopTrack.mock.callCount(), 1);
});
