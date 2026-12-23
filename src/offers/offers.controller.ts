import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OffersService } from './offers.service';
import { CreateOfferDto } from './dto/create-offer.dto';
import { User } from '../users/entities/user.entity';

@UseGuards(JwtAuthGuard)
@Controller('offers')
export class OffersController {
  constructor(private offersService: OffersService) {}

  @Post()
  create(@Request() req: { user: User }, @Body() createOfferDto: CreateOfferDto) {
    return this.offersService.createForUser(createOfferDto, req.user);
  }

  @Get()
  findMany(@Request() req: { user: User }) {
    return this.offersService.findManyForUser(req.user.id);
  }
}
