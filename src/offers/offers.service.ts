import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Offer } from './entities/offer.entity';
import { User } from '../users/entities/user.entity';
import { WishesService } from '../wishes/wishes.service';
import { CreateOfferDto } from './dto/create-offer.dto';

@Injectable()
export class OffersService {
  constructor(
    @InjectRepository(Offer)
    private offersRepository: Repository<Offer>,
    private wishesService: WishesService,
  ) {}

  create(offer: Partial<Offer>) {
    return this.offersRepository.save(offer);
  }

  findOne(query: FindOptionsWhere<Offer>) {
    return this.offersRepository.findOne({ where: query });
  }

  findMany(query: FindOptionsWhere<Offer> | FindOptionsWhere<Offer>[]) {
    return this.offersRepository.find({ where: query });
  }

  updateOne(query: FindOptionsWhere<Offer>, offer: Partial<Offer>) {
    return this.offersRepository.update(query, offer);
  }

  removeOne(query: FindOptionsWhere<Offer>) {
    return this.offersRepository.delete(query);
  }

  async findManyForUser(userId: number) {
    const offers = await this.offersRepository.find({
      relations: { user: true, item: true },
    });
    return offers.map((offer) => {
      if (offer.hidden && offer.user.id !== userId) {
        return { ...offer, user: 'Hidden' };
      }
      return offer;
    });
  }

  async findById(id: number) {
    return this.offersRepository.findOne({
      where: { id },
      relations: { user: true, item: true },
    });
  }

  async createForUser(dto: CreateOfferDto, user: User) {
    const wish = await this.wishesService.findById(dto.itemId);
    if (!wish) {
      throw new NotFoundException('Подарок не найден');
    }
    if (wish.owner.id === user.id) {
      throw new ForbiddenException(
        'Нельзя вносить деньги на собственные подарки',
      );
    }
    const raised = Number(wish.raised);
    const price = Number(wish.price);
    if (raised >= price) {
      throw new ForbiddenException('Деньги на этот подарок уже собраны');
    }
    if (raised + dto.amount > price) {
      throw new BadRequestException(
        'Сумма всех заявок не может превышать стоимость подарка',
      );
    }
    const offer = await this.create({
      amount: dto.amount,
      hidden: dto.hidden ?? false,
      user,
      item: wish,
    });
    await this.wishesService.updateOne(
      { id: wish.id },
      { raised: raised + dto.amount },
    );
    return offer;
  }
}
