import { AIAgentEntity } from "src/entities/AIAgent.entity";

export interface AIAgentRepository {
    save(agent: AIAgentEntity): Promise<AIAgentEntity | null>;
    findByClientId(id: string): Promise<AIAgentEntity | null>;
    findByOwner(ownerId: string): Promise<AIAgentEntity[] | null>; 
    grantScopes(scopes: string[]): Promise<void>;
    revoke(id: string): Promise<void>;
}