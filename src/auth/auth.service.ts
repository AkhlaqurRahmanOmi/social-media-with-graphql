import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { CrerateUserInputDto } from 'src/user/dto/crerate-user-input.dto';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Role } from 'src/enums/role.enum';
import { SignInInputDto } from 'src/user/dto/signin-input.dto';
import { JwtService } from '@nestjs/jwt';
import { AuthPayload } from './entities/auth-payload';
import { JwtUser } from './types/jwt-user';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async registerUser(input: CrerateUserInputDto): Promise<User> {
    const hassedPassword = await bcrypt.hash(input.password, 10);
    const newUser = this.userRepo.create({
      ...input,
      password: hassedPassword,
      role: Role.USER, // Default role
    });
    return this.userRepo.save(newUser);
  }

  async validateUser({
    email,
    password,
  }: SignInInputDto): Promise<User | null> {
    const user = await this.userRepo.findOneOrFail({ where: { email } });
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }

  async generateToken(userId: Number) {
    const payload = { sub: { userId } };
    const accessToken = await this.jwtService.signAsync(payload)
    return {accessToken}
  }

  async login(user: User):Promise<AuthPayload>{
    const {accessToken} = await this.generateToken(user.id);
    return{
        userId: user.id,
        role: user.role,
        accessToken
    }
  }

  async validateJwtUser(userId: number) {
    const user = await this.userRepo.findOneByOrFail({ id: userId });
    const jwtUser: JwtUser = {
      userId: user.id,
      role: user.role,
    };
    return jwtUser;
  }
}
