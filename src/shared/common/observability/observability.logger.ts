import { Inject, Injectable, Scope, Logger } from "@nestjs/common";
import { CorrelationStorage } from "../correlation/correlation.storage";
import { INQUIRER } from "@nestjs/core";

export type LogMeta = Readonly<Record<string, unknown>>;

@Injectable({ scope: Scope.TRANSIENT })
export class ObservabilityLogger {

    private readonly logger: Logger;
    
    constructor(
        @Inject(INQUIRER) parent: object | undefined,
        private readonly correlationStorage: CorrelationStorage
    ){
        this.logger = new Logger(parent?.constructor?.name ?? 'App');
    }

    warn(operation: string, meta?: LogMeta){
        this.logger.warn(operation, this.enrich(meta))
    }

    log(operation: string, meta?: LogMeta){
        this.logger.log(operation, this.enrich(meta))
    }

    error(operation: string, error: unknown, meta?: LogMeta){
        const err = error instanceof Error ? error : new Error(String(error));
        this.logger.error(operation, {
        ...this.enrich(meta),
        errorName: err.name,
        errorMessage: err.message,
        stack: err.stack,
        });
    }

    debug(operation: string, meta?: LogMeta){
        this.logger.debug(operation, this.enrich(meta))
    }

    private enrich(meta?: LogMeta){
        return { ...meta, correlationId: this.correlationStorage.get() }
    }
}
