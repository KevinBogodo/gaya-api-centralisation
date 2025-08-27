import { Module } from '@nestjs/common';
import { ApisService } from './apis.service';
import { ApisController } from './apis.controller';
import { SwaggerParserService } from './services/swagger-parser.service';
import { SyncService } from './services/sync.service';

@Module({
  controllers: [ApisController],
  providers: [ApisService, SwaggerParserService, SyncService],
  exports: [ApisService],
})
export class ApisModule {}