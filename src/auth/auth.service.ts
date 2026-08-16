// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { CreateUserDto } from "src/users/dto/create-user.dto";
import { User } from "src/users/entities/user.entity";
import { UsersService } from "src/users/users.service";

import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(username: string, password: string) 
  {
    // console.log('🔍 Login attempt:', { username, password });
  
    const user = await this.userService.getUserByUsername(username);
    // console.log('👤 User found:', user);
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    
    // console.log('🔐 Stored hash:', user.password);
    
    const isPasswordValid = await this.verifyPassword(
      user,
      password,
      user.password,
    );
    // console.log('✅ Password valid?:', isPasswordValid);
    
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    
    const { password: _, ...userWithoutPassword } = user;
    
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      username: user.username,
      role: user.role,
    });

    return {
      message: 'Login successful',
      data: {
        ...userWithoutPassword,
        accessToken,
      },
    };
  }

  async signup(createUserDto: CreateUserDto) {
    const existingByEmail = await this.userService.getUserByEmail(createUserDto.email);
    if (existingByEmail) {
      console.log('❌ Signup failed: Email already in use');
      throw new UnauthorizedException('Email already in use');
    }

    const hashedPassword = this.hashPassword(createUserDto.password);
    const newUser: CreateUserDto = {
      ...createUserDto,
      password: hashedPassword,
    };
    return await this.userService.create(newUser);
  }
  
  hashPassword(password: string) {    
    return bcrypt.hashSync(password, 10);
  }
  
  async verifyPassword(
    user: User,
    password: string,
    hashedPassword: string
  ) {
    return user && (await bcrypt.compare(
      password, hashedPassword
    ));
  }
}