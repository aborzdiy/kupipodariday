import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { WishesService } from './wishes.service';
import { CreateWishDto } from './dto/create-wish.dto';
import { UpdateWishDto } from './dto/update-wish.dto';
import { User } from '../users/entities/user.entity';

@UseGuards(JwtAuthGuard)
@Controller('wishes')
export class WishesController {
  constructor(private wishesService: WishesService) {}

  @Post()
  create(
    @Request() req: { user: User },
    @Body() createWishDto: CreateWishDto,
  ) {
    return this.wishesService.createForUser(createWishDto, req.user);
  }

  @Get()
  findMany() {
    return this.wishesService.findMany({});
  }

  @Get('last')
  findLast() {
    return this.wishesService.findLast();
  }

  @Get('top')
  findTop() {
    return this.wishesService.findTop();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const wish = await this.wishesService.findById(id);
    if (!wish) {
      throw new NotFoundException('Подарок не найден');
    }
    return wish;
  }

  @Patch(':id')
  update(
    @Request() req: { user: User },
    @Param('id', ParseIntPipe) id: number,
    @Body() updateWishDto: UpdateWishDto,
  ) {
    return this.wishesService.updateForUser(req.user.id, id, updateWishDto);
  }

  @Delete(':id')
  remove(
    @Request() req: { user: User },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.wishesService.removeForUser(req.user.id, id);
  }

  @Post(':id/copy')
  copy(
    @Request() req: { user: User },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.wishesService.copyForUser(req.user.id, id);
  }
}
