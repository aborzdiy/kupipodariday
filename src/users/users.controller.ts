import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ILike } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';
import { WishesService } from '../wishes/wishes.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { FindUserDto } from './dto/find-user.dto';
import { User } from './entities/user.entity';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly wishesService: WishesService,
  ) {}

  @Get('me')
  async findOwn(@Request() req: { user: User }) {
    const { password: _password, ...user } = req.user;
    return user;
  }

  @Patch('me')
  async updateOwn(
    @Request() req: { user: User },
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const dto = { ...updateUserDto };
    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }
    await this.usersService.updateOne({ id: req.user.id }, dto);
    const updatedUser = await this.usersService.findOne({ id: req.user.id });
    if (!updatedUser) {
      throw new NotFoundException('Пользователь не найден');
    }
    const { password: _password, ...user } = updatedUser;
    return user;
  }

  @Post('find')
  async findMany(@Body() queryDto: FindUserDto) {
    const users = await this.usersService.findMany([
      { username: ILike(`%${queryDto.query}%`) },
      { email: ILike(`%${queryDto.query}%`) },
    ]);
    return users.map(({ password: _password, ...user }) => user);
  }

  @Get('me/wishes')
  async findOwnWishes(@Request() req: { user: User }) {
    return this.wishesService.findMany({ owner: { id: req.user.id } });
  }

  @Get(':username')
  async findByUsername(@Request() req: { params: { username: string } }) {
    const user = await this.usersService.findOne({
      username: req.params.username,
    });
    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }
    const { password: _password, email: _email, ...safeUser } = user;
    return safeUser;
  }

  @Get(':username/wishes')
  async findWishesByUsername(
    @Request() req: { params: { username: string } },
  ) {
    const user = await this.usersService.findOne({
      username: req.params.username,
    });
    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }
    return this.wishesService.findMany({ owner: { id: user.id } });
  }
}
