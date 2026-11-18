import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('agents')
export class AIAgentEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'owner_id', type: 'uuid' })
    ownerId: string;

    @Column({ type: 'text' })
    name: string;

    @Column({ name: 'client_secret_hash', type: 'text' })
    clientSecretHash: string;

    @Column('text', { name: 'requested_scopes', array: true })
    requestedScopes: string[];

    @Column('text', { name: 'granted_scopes', array: true })
    grantedScopes: string[];

    @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
    revokedAt: Date | null;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;
}
