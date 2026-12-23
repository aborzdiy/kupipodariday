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
import { WishlistsService } from './wishlists.service';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { UpdateWishlistDto } from './dto/update-wishlist.dto';
import { User } from '../users/entities/user.entity';

@UseGuards(JwtAuthGuard)
@Controller('wishlists')
export class WishlistsController {
  constructor(private readonly wishlistsService: WishlistsService) {}

  @Post()
  create(
    @Request() req: { user: User },
    @Body() createWishlistDto: CreateWishlistDto,
  ) {
    return this.wishlistsService.createForUser(createWishlistDto, req.user);
  }

  @Get()
  findMany() {
    return this.wishlistsService.findMany({});
  }

  @Get('me')
  async findOwn(@Request() req: { user: User }) {
    return this.wishlistsService.findMany({ owner: { id: req.user.id } });
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const wishlist = await this.wishlistsService.findById(id);
    if (!wishlist) {
      throw new NotFoundException('Вишлист не найден');
    }
    const { owner, ...rest } = wishlist;
    const { password: _password, ...safeOwner } = owner;
    return { ...rest, owner: safeOwner };
  }

  @Patch(':id')
  update(
    @Request() req: { user: User },
    @Param('id', ParseIntPipe) id: number,
    @Body() updateWishlistDto: UpdateWishlistDto,
  ) {
    return this.wishlistsService.updateForUser(
      req.user.id,
      id,
      updateWishlistDto,
    );
  }

  @Delete(':id')
  remove(
    @Request() req: { user: User },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.wishlistsService.removeForUser(req.user.id, id);
  }
}
