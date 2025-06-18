import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import {CrerateUserInputDto} from "./dto/crerate-user-input.dto";
import {UpdateUserInputDto} from "./dto/update-user-input.dto";

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private  readonly userRepo: Repository<User>// Assuming User is an entity defined in your application
  ) {}

  async findAll(): Promise<User[]> {
    return await this.userRepo.find();
  }

  async findOne(id: number): Promise<User> {
    return await this.userRepo.findOneOrFail({ where :{
      id
      } });
  }

  async create(createUserInput: CrerateUserInputDto) {
    const newUser = this.userRepo.create(createUserInput);
    return await this.userRepo.save(newUser);
  }

  async update(id: number, updateUserInput: UpdateUserInputDto) {
    const updatedUser = await this.userRepo.findOneOrFail({ where :{id} });
    return await this.userRepo.save( new User(Object.assign(updatedUser, updateUserInput)) );
  }

  async  remove(id: number) {
    const result = await this.userRepo.delete(id);
    return result.affected === 0; // Returns true if a user was deleted
  }
}
