import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Wishlist } from './entities/wishlist.entity';
import { User } from '../users/entities/user.entity';
import { WishesService } from '../wishes/wishes.service';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { UpdateWishlistDto } from './dto/update-wishlist.dto';

@Injectable()
export class WishlistsService {
  constructor(
    @InjectRepository(Wishlist)
    private wishlistsRepository: Repository<Wishlist>,
    private wishesService: WishesService,
  ) {}

  create(wishlist: Partial<Wishlist>) {
    return this.wishlistsRepository.save(wishlist);
  }

  findOne(query: FindOptionsWhere<Wishlist>) {
    return this.wishlistsRepository.findOne({ where: query });
  }

  findMany(query: FindOptionsWhere<Wishlist> | FindOptionsWhere<Wishlist>[]) {
    return this.wishlistsRepository.find({ where: query });
  }

  updateOne(query: FindOptionsWhere<Wishlist>, wishlist: Partial<Wishlist>) {
    return this.wishlistsRepository.update(query, wishlist);
  }

  removeOne(query: FindOptionsWhere<Wishlist>) {
    return this.wishlistsRepository.delete(query);
  }

  async findById(id: number) {
    return this.wishlistsRepository.findOne({
      where: { id },
      relations: { owner: true, items: true },
    });
  }

  async createForUser(dto: CreateWishlistDto, owner: User): Promise<Wishlist> {
    const items = await this.wishesService.findManyByIds(dto.items);
    return this.create({ ...dto, items, owner });
  }

  async updateForUser(
    userId: number,
    wishlistId: number,
    dto: UpdateWishlistDto,
  ): Promise<Wishlist> {
    const wishlist = await this.wishlistsRepository.findOne({
      where: { id: wishlistId },
      relations: { owner: true },
    });
    if (!wishlist) {
      throw new NotFoundException('Вишлист не найден');
    }
    if (wishlist.owner.id !== userId) {
      throw new ForbiddenException('Нельзя изменять чужие вишлисты');
    }
    const { items: itemIds, ...rest } = dto;
    const updateData: Partial<Wishlist> = { ...rest };
    if (itemIds) {
      updateData.items = await this.wishesService.findManyByIds(itemIds);
    }
    await this.updateOne(
      { id: wishlistId, owner: { id: userId } },
      updateData,
    );
    const updatedWishlist = await this.findOne({ id: wishlistId });
    if (!updatedWishlist) {
      throw new NotFoundException('Вишлист не найден');
    }
    return updatedWishlist;
  }

  async removeForUser(userId: number, wishlistId: number) {
    const wishlist = await this.wishlistsRepository.findOne({
      where: { id: wishlistId },
      relations: { owner: true },
    });
    if (!wishlist) {
      throw new NotFoundException('Вишлист не найден');
    }
    if (wishlist.owner.id !== userId) {
      throw new ForbiddenException('Нельзя удалять чужие вишлисты');
    }
    return this.removeOne({ id: wishlistId });
  }
}
