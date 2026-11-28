import { Global, Module } from '@nestjs/common';
import { MlBridgeService } from './ml-bridge.service';

@Global()
@Module({
  providers: [MlBridgeService],
  exports: [MlBridgeService],
})
export class MlBridgeModule {}
