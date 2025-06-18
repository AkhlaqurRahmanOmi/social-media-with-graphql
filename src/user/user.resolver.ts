import {Args, Int, Mutation, Query, ResolveField, Resolver} from '@nestjs/graphql';
import { User } from 'src/entities/user.entity';
import { UserService } from './user.service';
import {CrerateUserInputDto} from "./dto/crerate-user-input.dto";
import {UpdateUserInputDto} from "./dto/update-user-input.dto";

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  //list all users
  @Query(
    () => [User],
    { name: 'users' },
  )
  async findAll() {
    return await this.userService.findAll();
  }
  //get a single user
  @Query (() => User)
  async getUser(@Args('id', {type : ()=> Int}) id: number) {
    return await  this.userService.findOne(id);
  }
  @ResolveField ('profile')
  async profile(user: User) {
    return await user.profile;
  }

  @ResolveField('posts')
  async posts(user: User) {
    return await user.posts;
  }

  @Mutation(() => User)
   createUser(@Args("createUserInput") createUserInput: CrerateUserInputDto){
    return  this.userService.create(createUserInput);
  }

  @Mutation(() => User)
  updateUser(
    @Args('id', { type: () => Int }) id: number,
    @Args('updateUserInput') updateUserInput: UpdateUserInputDto,
  ){
    return this.userService.update(id, updateUserInput);
  }

  @Mutation (()=> Boolean)
  removeUser(@Args('id', { type: () => Int }) id: number) {
    return this.userService.remove(id);
  }
}
