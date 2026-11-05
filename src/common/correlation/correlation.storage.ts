import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import { CORRELATION_REGEX } from './correlation.constants';

interface CorrelationContext {
  readonly correlationId: string;
}

export class InvalidCorrelationIdError extends Error {
  constructor() {
    super('Correlation id does not match cosmic|<uuid>');
  }
}

@Injectable()
export class CorrelationStorage {
  private readonly als = new AsyncLocalStorage<CorrelationContext>();

  run<T>(correlationId: string, fn: () => T): T {
    if (!CORRELATION_REGEX.test(correlationId)) {
      throw new InvalidCorrelationIdError();
    }
    return this.als.run({ correlationId }, fn);
  }

  get(): string | undefined {
    return this.als.getStore()?.correlationId;
  }
}