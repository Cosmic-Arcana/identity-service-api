import { randomUUID } from 'node:crypto';

export const CORRELATION_HEADER = 'x-correlation-id';
export const CORRELATION_REGEX = /^[A-Za-z0-9_-]{8,128}$/;

export const createCorrelationId = (): string => randomUUID();
