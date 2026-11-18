import { Global, Module } from "@nestjs/common";
import { ObservabilityLogger } from "./observability.logger";

@Global()
@Module({
    providers: [ObservabilityLogger],
    exports: [ObservabilityLogger]
})
export class ObservabilityModule {}
