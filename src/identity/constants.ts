import { AccountScope, AgentScope, HistoryScope, SpreadScope, type Scope } from '@cosmic-arcana/contracts';

export const DEFAULT_USER_SCOPES = [
  SpreadScope.CREATE,      // spreads:create
  SpreadScope.READ,        // spreads:read
  SpreadScope.DELETE,      // spreads:delete
  HistoryScope.READ,       // history:read
  HistoryScope.DELETE,     // history:delete
  AgentScope.READ,         // agents:read
  AgentScope.CREATE,       // agents:create
  AgentScope.GRANT,        // agents:grant
  AgentScope.REVOKE,       // agents:revoke
  AccountScope.DELETE,     // account:delete
] as const satisfies readonly Scope[];
