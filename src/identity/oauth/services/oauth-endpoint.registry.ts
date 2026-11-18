import { Injectable, OnModuleInit } from '@nestjs/common';
import { PATH_METADATA } from '@nestjs/common/constants';
import { DiscoveryService, MetadataScanner, Reflector } from '@nestjs/core';
import { OAuthEndpoint, type OAuthEndpointField } from '../../../shared/decorators/oauth-endpoint.decorator';
import { config } from 'src/shared/common/env/config';

const REQUIRED: OAuthEndpointField[] = ['authorization_endpoint', 'token_endpoint', 'jwks_uri'];

@Injectable()
export class OAuthEndpointRegistry implements OnModuleInit {
  private readonly endpoints = new Map<OAuthEndpointField, string>();

  constructor(
    private readonly discovery: DiscoveryService,
    private readonly scanner: MetadataScanner,
    private readonly reflector: Reflector,
  ) { }

  onModuleInit(): void {
    for (const wrapper of this.discovery.getControllers()) {
      const { instance, metatype } = wrapper;
      if (!instance || !metatype) continue;

      const prototype = Object.getPrototypeOf(instance);
      const base = this.path(this.reflector.get(PATH_METADATA, metatype));

      for (const name of this.scanner.getAllMethodNames(prototype)) {
        const handler = prototype[name];
        const field = this.reflector.get<OAuthEndpointField>(OAuthEndpoint.KEY, handler);
        if (!field) continue;

        if (this.endpoints.has(field)) throw new Error(`Duplicate @OAuthEndpoint('${field}')`);
        const route = this.path(this.reflector.get(PATH_METADATA, handler));
        this.endpoints.set(field, `${config.issuer}${base}${route}`);
      }
    }

    const missing = REQUIRED.filter((f) => !this.endpoints.has(f));
    if (missing.length) throw new Error(`Missing @OAuthEndpoint: ${missing.join(', ')}`);
  }

  all(): Record<string, string> {
    return Object.fromEntries(this.endpoints);
  }

  private path(raw: string | string[] | undefined): string {
    const p = Array.isArray(raw) ? raw[0] : raw;
    return !p || p === '/' ? '' : `/${p.replace(/^\/|\/$/g, '')}`;
  }
}
