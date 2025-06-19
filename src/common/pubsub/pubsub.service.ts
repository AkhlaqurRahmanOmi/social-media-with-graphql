import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';

export const PUB_SUB = 'PUB_SUB';

export const USER_ADDED = 'USER_ADDED';
export const USER_UPDATED = 'USER_UPDATED';
// Add more event types here as needed

@Injectable()
export class PubSubService extends PubSub implements OnModuleDestroy {
  constructor() {
    super();
  }

  async onModuleDestroy() {
    // Clean up any resources when the module is destroyed
    await this.publish(USER_ADDED, { userAdded: null });
    await this.publish(USER_UPDATED, { userUpdated: null });
  }
}
