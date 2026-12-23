import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Wishlist } from './entities/wishlist.entity';

@Injectable()
export class WishlistsService {
  constructor(
    @InjectRepository(Wishlist)
    private wishlistsRepository: Repository<Wishlist>,
  ) {}

  create(wishlist: Partial<Wishlist>) {
    return this.wishlistsRepository.save(wishlist);
  }

  findOne(query: FindOptionsWhere<Wishlist>) {
    return this.wishlistsRepository.findOne({ where: query });
  }

  findMany(query: FindOptionsWhere<Wishlist>) {
    return this.wishlistsRepository.find({ where: query });
  }

  updateOne(query: FindOptionsWhere<Wishlist>, wishlist: Partial<Wishlist>) {
    return this.wishlistsRepository.update(query, wishlist);
  }

  removeOne(query: FindOptionsWhere<Wishlist>) {
    return this.wishlistsRepository.delete(query);
  }
}
