import { InputType, PartialType } from '@nestjs/graphql';
import { User } from '../../entities/user.entity';
import { CrerateUserInputDto } from './crerate-user-input.dto';

@InputType()
export class UpdateUserInputDto extends PartialType(CrerateUserInputDto){

}