import { SessionEntity } from "src/sessions/domain/session.entity";

export interface SessionRepository {
  getById(id: string): Promise<SessionEntity | null>;
  revokeAllForUser(id: string): Promise<void>;
  refresh(id: string): Promise<void>;
  findByHash(hash: string): Promise<SessionEntity>;
  save(session: SessionEntity): Promise<SessionEntity | null>;
}
