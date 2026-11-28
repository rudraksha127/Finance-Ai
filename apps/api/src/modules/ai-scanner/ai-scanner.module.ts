import { Module } from '@nestjs/common';
import { AiScannerController } from './ai-scanner.controller';
import { AiScannerService } from './ai-scanner.service';

@Module({
  controllers: [AiScannerController],
  providers: [AiScannerService],
  exports: [AiScannerService],
})
export class AiScannerModule {}
