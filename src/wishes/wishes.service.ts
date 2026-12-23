import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import { Wish } from './entities/wish.entity';
import { User } from '../users/entities/user.entity';
import { CreateWishDto } from './dto/create-wish.dto';
import { UpdateWishDto } from './dto/update-wish.dto';

@Injectable()
export class WishesService {
  constructor(
    @InjectRepository(Wish)
    private readonly wishesRepository: Repository<Wish>,
  ) {}

  create(wish: Partial<Wish>) {
    return this.wishesRepository.save(wish);
  }

  findOne(query: FindOptionsWhere<Wish>) {
    return this.wishesRepository.findOne({ where: query });
  }

  findMany(query: FindOptionsWhere<Wish> | FindOptionsWhere<Wish>[]) {
    return this.wishesRepository.find({ where: query });
  }

  updateOne(query: FindOptionsWhere<Wish>, wish: Partial<Wish>) {
    return this.wishesRepository.update(query, wish);
  }

  removeOne(query: FindOptionsWhere<Wish>) {
    return this.wishesRepository.delete(query);
  }

  async findById(id: number) {
    return this.wishesRepository.findOne({
      where: { id },
      relations: { owner: true },
    });
  }

  findLast() {
    return this.wishesRepository.find({
      order: { createdAt: 'DESC' },
      take: 40,
    });
  }

  findTop() {
    return this.wishesRepository.find({
      order: { copied: 'DESC' },
      take: 20,
    });
  }

  async copyForUser(userId: number, wishId: number): Promise<Wish> {
    const wish = await this.wishesRepository.findOne({
      where: { id: wishId },
      relations: { owner: true },
    });
    if (!wish) {
      throw new NotFoundException('Подарок не найден');
    }
    await this.wishesRepository.increment({ id: wishId }, 'copied', 1);
    const {
      id: _id,
      createdAt: _createdAt,
      updatedAt: _updatedAt,
      owner: _owner,
      offers: _offers,
      ...data
    } = wish;
    return this.create({
      ...data,
      raised: 0,
      copied: 0,
      owner: { id: userId } as User,
    });
  }

  async findManyByIds(ids: number[]) {
    if (!ids || ids.length === 0) {
      return [];
    }
    return this.wishesRepository.find({ where: { id: In(ids) } });
  }

  async createForUser(dto: CreateWishDto, owner: User): Promise<Wish> {
    return this.create({ ...dto, owner, raised: 0, copied: 0 });
  }

  async updateForUser(
    userId: number,
    wishId: number,
    dto: UpdateWishDto,
  ): Promise<Wish> {
    const wish = await this.wishesRepository.findOne({
      where: { id: wishId },
      relations: { owner: true },
    });
    if (!wish) {
      throw new NotFoundException('Подарок не найден');
    }
    if (wish.owner.id !== userId) {
      throw new ForbiddenException('Нельзя изменять чужие подарки');
    }
    const dtoRecord = dto as unknown as Record<string, unknown>;
    if (dtoRecord.raised !== undefined) {
      throw new ForbiddenException(
        'Сумма собранных средств недоступна для изменения',
      );
    }
    if (dtoRecord.price !== undefined && Number(wish.raised) > 0) {
      throw new ForbiddenException(
        'Нельзя изменить стоимость: уже есть желающие скинуться',
      );
    }
    const { raised: _raised, ...updateData } = dto as unknown as Partial<Wish>;
    await this.updateOne({ id: wishId, owner: { id: userId } }, updateData);
    const updatedWish = await this.findOne({ id: wishId });
    if (!updatedWish) {
      throw new NotFoundException('Подарок не найден');
    }
    return updatedWish;
  }

  async removeForUser(userId: number, wishId: number) {
    const wish = await this.wishesRepository.findOne({
      where: { id: wishId },
      relations: { owner: true },
    });
    if (!wish) {
      throw new NotFoundException('Подарок не найден');
    }
    if (wish.owner.id !== userId) {
      throw new ForbiddenException('Нельзя удалять чужие подарки');
    }
    await this.removeOne({ id: wishId });
    return wish;
  }
}
