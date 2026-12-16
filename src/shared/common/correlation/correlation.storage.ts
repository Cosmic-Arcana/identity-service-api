import { Injectable } from '@nestjs/common';
import { getCorrelationId, runWithCorrelationId } from '@cosmic-arcana/sdk';
import { CORRELATION_REGEX } from './correlation.constants.js';

export class InvalidCorrelationIdError extends Error {
  constructor() {
    super('Correlation id is invalid');
  }
}

@Injectable()
export class CorrelationStorage {
  run<T>(correlationId: string, fn: () => T): T {
    if (!CORRELATION_REGEX.test(correlationId)) {
      throw new InvalidCorrelationIdError();
    }
    return runWithCorrelationId(correlationId, fn);
  }

  get(): string | undefined {
    return getCorrelationId() ?? undefined;
  }
}
