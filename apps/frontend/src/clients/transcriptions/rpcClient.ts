import { createORPCClient } from '@orpc/client';
import { RPCLink } from '@orpc/client/fetch';
import type { RecordingsRpcClient } from '@voice/contracts/recordings/rpc';

const link = new RPCLink({ url: () => new URL('/rpc', window.location.origin) });

export const recordingsRpc: RecordingsRpcClient = createORPCClient(link);
