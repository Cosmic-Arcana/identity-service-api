import { SessionEntity } from "src/entities/session.entity";

export interface Session {
  getById(id: string): Promise<SessionEntity | null>;
  revokeAllForUser(id: string): Promise<void>;
  refresh(id: string): Promise<void>;
  findByHash(hash: string): Promise<Session>;
  save(session: SessionEntity): Promise<SessionEntity | null>;
}