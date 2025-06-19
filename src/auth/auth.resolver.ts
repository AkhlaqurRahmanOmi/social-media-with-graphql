import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { User } from 'src/entities/user.entity';
import { CrerateUserInputDto } from 'src/user/dto/crerate-user-input.dto';
import { AuthPayload } from './entities/auth-payload';
import { SignInInputDto } from 'src/user/dto/signin-input.dto';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => User)
  signUp(
    @Args('input')
    input: CrerateUserInputDto,
  ) {
    return this.authService.registerUser(input);
  }

  @Mutation(()=> AuthPayload)
  async signIn(@Args('input') input: SignInInputDto) {
    const user = await this.authService.validateUser(input);
    if (!user) {
      throw new Error('Invalid credentials');
    }
    return this.authService.login(user);
  }
  
}
