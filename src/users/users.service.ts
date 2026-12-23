import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  create(user: Partial<User>) {
    return this.usersRepository.save(user);
  }

  findOne(query: FindOptionsWhere<User>) {
    return this.usersRepository.findOne({ where: query });
  }

  findMany(query: FindOptionsWhere<User> | FindOptionsWhere<User>[]) {
    return this.usersRepository.find({ where: query });
  }

  updateOne(query: FindOptionsWhere<User>, user: Partial<User>) {
    return this.usersRepository.update(query, user);
  }

  removeOne(query: FindOptionsWhere<User>) {
    return this.usersRepository.delete(query);
  }
}
