import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { CreateUserDto } from '../users/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<User> {
    const user = await this.usersService.findOne({ username });
    if (!user) {
      throw new UnauthorizedException('Неверное имя пользователя или пароль');
    }
    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('Неверное имя пользователя или пароль');
    }
    return user;
  }

  async register(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const { email, username } = createUserDto;
    const existingUserByEmail = await this.usersService.findOne({ email });
    if (existingUserByEmail) {
      throw new UnauthorizedException('Такой email уже зарегистрирован');
    }
    const existingUserByUsername = await this.usersService.findOne({
      username,
    });
    if (existingUserByUsername) {
      throw new UnauthorizedException('Такое имя пользователя уже занято');
    }
    const password = await bcrypt.hash(createUserDto.password, 10);
    const user = await this.usersService.create({
      ...createUserDto,
      password,
    });
    const { password: _, ...safeUser } = user;
    return safeUser;
  }

  async login(user: User) {
    const payload = { sub: user.id, username: user.email };
    return { access_token: this.jwtService.sign(payload) };
  }
}
