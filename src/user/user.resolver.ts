import { Args, Int, Mutation, Query, ResolveField, Resolver, Subscription } from '@nestjs/graphql';
import { Inject } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';
import { User } from 'src/entities/user.entity';
import { UserService } from './user.service';
import { CrerateUserInputDto } from './dto/crerate-user-input.dto';
import { UpdateUserInputDto } from './dto/update-user-input.dto';
import { GqlJwtGuard } from 'src/auth/gaurds/gql-jwt-gaurd/gql-jwt-gaurd.guard';
import { UseGuards } from '@nestjs/common';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { JwtUser } from 'src/auth/types/jwt-user';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/enums/role.enum';
import { PUB_SUB, USER_ADDED, USER_UPDATED } from 'src/common/pubsub/pubsub.service';

@Resolver(() => User)
export class UserResolver {
  constructor(
    private readonly userService: UserService,
    @Inject(PUB_SUB) private readonly pubSub: PubSub,
  ) {}

  //list all users
  @Query(() => [User], { name: 'users' })
  async findAll() {
    return await this.userService.findAll();
  }

  //get a single user
  @Query(() => User)
  async getUser(@Args('id', { type: () => Int }) id: number) {
    return await this.userService.findOne(id);
  }

  @ResolveField('profile')
  async profile(user: User) {
    return await user.profile;
  }

  @ResolveField('posts')
  async posts(user: User) {
    return await user.posts;
  }

  @Subscription(() => User, {
    name: 'userAdded',
    filter: (payload, variables) => {
      // Only notify if the added user's ID matches the requested userId, or if no userId is provided
      if (!variables.userId) return true;
      return payload.userAdded.id === variables.userId;
    },
  })
  userAdded(@Args('userId', { type: () => Int, nullable: true }) userId?: number) {
    return this.pubSub.asyncIterator(USER_ADDED);
  }

  @Subscription(() => User, {
    name: 'userUpdated',
  })
  userUpdated() {
    return this.pubSub.asyncIterator(USER_UPDATED);
  }

  @Mutation(() => User)
  async createUser(@Args('createUserInput') createUserInput: CrerateUserInputDto) {
    const user = await this.userService.create(createUserInput);
    await this.pubSub.publish(USER_ADDED, { userAdded: user });
    return user;
  }

  @UseGuards(GqlJwtGuard)
  @Roles(Role.ADMIN, Role.USER)
  @Mutation(() => User)
  async updateUser(
    @CurrentUser() user: JwtUser,
    @Args('updateUserInput') updateUserInput: UpdateUserInputDto,
  ) {
    const updatedUser = await this.userService.update(user.userId, updateUserInput);
    await this.pubSub.publish(USER_UPDATED, { userUpdated: updatedUser });
    return updatedUser;
  }

  @Mutation(() => Boolean)
  async removeUser(@Args('id', { type: () => Int }) id: number) {
    return this.userService.remove(id);
  }
}
