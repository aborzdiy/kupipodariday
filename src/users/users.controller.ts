import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Patch,
  Request,
  UseGuards,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  async findOwn(@Request() req: { user: User }) {
    const { password, ...user } = req.user;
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
    const { password, ...user } = updatedUser;
    return user;
  }

  @Get(':username')
  async findByUsername(@Request() req: { params: { username: string } }) {
    const user = await this.usersService.findOne({
      username: req.params.username,
    });
    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }
    const { password, ...safeUser } = user;
    return safeUser;
  }
}
