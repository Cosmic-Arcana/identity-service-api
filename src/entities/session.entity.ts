import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('session')
export class SessionEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'user_id' })
    user_id: string;

    @Column({ name: 'token_hash' })
    tokenHash: string;

    @Column({ name: 'refresh_token' })
    refreshToken: string; 

    @Column({ name: 'expires_at' })
    expiresAt: string; 
    
    @Column({ name: 'user_agent' })
    userAgent: string; 

    @Column({ name: 'user_ip' })
    userIp: string; 

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
}