import { AccountScope, AgentScope, HistoryScope, SpreadScope, type Scope } from '@cosmic-arcana/sdk';

export const DEFAULT_USER_SCOPES = [
  SpreadScope.CREATE,      // spreads:create
  SpreadScope.READ,        // spreads:read
  HistoryScope.READ,       // history:read
  AgentScope.READ,         // agents:read
  AgentScope.CREATE,       // agents:create
  AgentScope.GRANT,        // agents:grant
  AgentScope.REVOKE,       // agents:revoke
  AccountScope.DELETE,     // account:delete
] as const satisfies readonly Scope[];
