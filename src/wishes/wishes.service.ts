import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Wish } from './entities/wish.entity';

@Injectable()
export class WishesService {
  constructor(
    @InjectRepository(Wish)
    private wishesRepository: Repository<Wish>,
  ) {}

  create(wish: Partial<Wish>) {
    return this.wishesRepository.save(wish);
  }

  findOne(query: FindOptionsWhere<Wish>) {
    return this.wishesRepository.findOne({ where: query });
  }

  findMany(query: FindOptionsWhere<Wish>) {
    return this.wishesRepository.find({ where: query });
  }

  updateOne(query: FindOptionsWhere<Wish>, wish: Partial<Wish>) {
    return this.wishesRepository.update(query, wish);
  }

  removeOne(query: FindOptionsWhere<Wish>) {
    return this.wishesRepository.delete(query);
  }
}
