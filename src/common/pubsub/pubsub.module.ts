import { Global, Module } from '@nestjs/common';
import { PubSubService, PUB_SUB } from './pubsub.service';

const pubsubProvider = {
  provide: PUB_SUB,
  useClass: PubSubService,
};

@Global()
@Module({
  providers: [pubsubProvider],
  exports: [pubsubProvider],
})
export class PubSubModule {}
