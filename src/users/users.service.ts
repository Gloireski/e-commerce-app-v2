// src/users/users.service.ts
import { 
  Injectable, 
  ConflictException, 
  InternalServerErrorException 
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "./entities/user.entity";
import { Repository } from "typeorm";
import { CreateUserDto } from "./dto/create-user.dto";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(user: CreateUserDto) {
    try {
      const newUser = this.userRepository.create(user);
      await this.userRepository.save(newUser);
      return newUser;
    } catch (error: any) {
      // PostgreSQL error code 23505 = unique_violation
      if (error.code === '23505') {
        throw new ConflictException(
          'A user with this email or username already exists',
        );
      }
      throw new InternalServerErrorException(
        'Failed to create user',
      );
    }
  }
  
  async getUserById(id: string) {
    return await this.userRepository.findOne({
      where: { id },
      relations: { orders: true },
    });
  }

  async getUserByUsername(username: string) {
    return await this.userRepository.findOne({
      where: { username },
      relations: { orders: true },
    });
  }

  async getUserByEmail(email: string) {
    return await this.userRepository.findOne({
      where: { email },
      relations: { orders: true }
    })
  }
}