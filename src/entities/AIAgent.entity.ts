import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity('ai_agents')
export class AIAgentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'owner_id' })
  ownerId: string;

  @Column({ name: 'secret_hash' })
  secretHash: string;

  @Column({ name: 'name' })
  name: string;

  @Column('text', { name: 'granted_scopes', array: true, default: '{}' })
  grantedScopes: string[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}