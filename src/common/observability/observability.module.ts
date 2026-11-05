import { Global, Module } from "@nestjs/common";
import { ObservabilityLogger } from "./observability.logger";
import { CorrelationStorage } from "../correlation/correlation.storage";

@Global()
@Module({
    imports: [ObservabilityLogger, CorrelationStorage],
    exports: [ObservabilityLogger, CorrelationStorage]
})
export class ObservabilityModule {}
