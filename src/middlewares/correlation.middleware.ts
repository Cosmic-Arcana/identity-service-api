import { NestMiddleware } from "@nestjs/common";
import type { Request, Response, NextFunction } from 'express';
import { CORRELATION_REGEX, createCorrelationId, CORRELATION_HEADER } from "../common/correlation/correlation.constants";
import { CorrelationStorage } from "../common/correlation/correlation.storage";

export class CorrelationMiddleware implements NestMiddleware {
    constructor(
        // just sets correlation id in storage, not logging
        private readonly correlationStorage: CorrelationStorage
    ){}
    
    use(request: Request, response: Response, next: NextFunction): void{
        const incomingId = String(request.headers[CORRELATION_HEADER]);
        const correlationId = typeof incomingId === 'string' && CORRELATION_REGEX.test(incomingId) ? incomingId : createCorrelationId();
        response.setHeader(CORRELATION_HEADER, correlationId);
        this.correlationStorage.run(correlationId, () => next());
    }
}
