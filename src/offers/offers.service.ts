import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Offer } from './entities/offer.entity';

@Injectable()
export class OffersService {
  constructor(
    @InjectRepository(Offer)
    private offersRepository: Repository<Offer>,
  ) {}

  create(offer: Partial<Offer>) {
    return this.offersRepository.save(offer);
  }

  findOne(query: FindOptionsWhere<Offer>) {
    return this.offersRepository.findOne({ where: query });
  }

  findMany(query: FindOptionsWhere<Offer>) {
    return this.offersRepository.find({ where: query });
  }

  updateOne(query: FindOptionsWhere<Offer>, offer: Partial<Offer>) {
    return this.offersRepository.update(query, offer);
  }

  removeOne(query: FindOptionsWhere<Offer>) {
    return this.offersRepository.delete(query);
  }
}
