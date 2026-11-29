import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RewardCardsService } from './reward-cards.service';
import { CreateRewardCardDto } from './dto/create-reward-card.dto';
import { UpdateRewardCardDto } from './dto/update-reward-card.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@Controller('reward-cards')
export class RewardCardsController {
  constructor(private readonly rewardCardsService: RewardCardsService) {}

  /** Player/Public: fetch active reward cards for home popup */
  @Get('active')
  getActiveCards(@Query('agencyId') agencyId?: string) {
    return this.rewardCardsService.getActiveRewardCards(agencyId || null);
  }

  /** Player clicks claim */
  @Post(':id/claim')
  claimCard(
    @Param('id') id: string,
    @Body('userId') userId?: string,
  ) {
    return this.rewardCardsService.claimReward(userId || 'guest', id);
  }

  /** Agency Admin lists reward cards */
  @Get('agency')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AGENCY_ADMIN, UserRole.SUPER_ADMIN)
  getAgencyCards(@CurrentUser() user: AuthenticatedUser) {
    return this.rewardCardsService.getAgencyRewardCards(user.agencyId || null);
  }

  /** Agency Admin creates a reward card */
  @Post('agency')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AGENCY_ADMIN, UserRole.SUPER_ADMIN)
  createCard(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateRewardCardDto,
  ) {
    return this.rewardCardsService.createRewardCard(user, dto);
  }

  /** Agency Admin updates a reward card */
  @Patch('agency/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AGENCY_ADMIN, UserRole.SUPER_ADMIN)
  updateCard(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateRewardCardDto,
  ) {
    return this.rewardCardsService.updateRewardCard(user, id, dto);
  }

  /** Agency Admin toggles status */
  @Patch('agency/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AGENCY_ADMIN, UserRole.SUPER_ADMIN)
  toggleStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body('isActive') isActive: boolean,
  ) {
    return this.rewardCardsService.toggleStatus(user, id, isActive);
  }

  /** Agency Admin deletes a reward card */
  @Delete('agency/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AGENCY_ADMIN, UserRole.SUPER_ADMIN)
  deleteCard(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.rewardCardsService.deleteRewardCard(user, id);
  }
}
