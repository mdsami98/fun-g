import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { RewardCardsService } from './reward-cards.service';
import { RewardCard } from './entities/reward-card.entity';
import { UserRole } from '../common/enums/user-role.enum';

describe('RewardCardsService', () => {
  let service: RewardCardsService;
  let mockRepo: {
    find: jest.Mock;
    findOne: jest.Mock;
    count: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
    remove: jest.Mock;
  };

  beforeEach(async () => {
    mockRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      count: jest.fn(),
      create: jest.fn((dto) => ({ id: 'card-1', ...dto })),
      save: jest.fn((card) => Promise.resolve({ id: 'card-1', ...card })),
      remove: jest.fn().mockResolvedValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RewardCardsService,
        {
          provide: getRepositoryToken(RewardCard),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<RewardCardsService>(RewardCardsService);
  });

  describe('getActiveRewardCards', () => {
    it('returns default presets if database is empty', async () => {
      mockRepo.find.mockResolvedValue([]);
      const cards = await service.getActiveRewardCards();
      expect(cards.length).toBe(5);
      expect(cards[0].title).toContain('iPhone');
    });

    it('returns database cards if available', async () => {
      const dbCards = [{ id: '1', title: 'Special Reward', isActive: true }];
      mockRepo.find.mockResolvedValue(dbCards);
      const cards = await service.getActiveRewardCards('agency-1');
      expect(cards).toEqual(dbCards);
    });
  });

  describe('createRewardCard', () => {
    it('throws BadRequestException if title is empty', async () => {
      await expect(
        service.createRewardCard(
          { userId: 'u1', role: UserRole.AGENCY_ADMIN, agencyId: 'ag1' },
          { title: '' },
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('creates and saves a valid reward card for agency', async () => {
      const res = await service.createRewardCard(
        { userId: 'u1', role: UserRole.AGENCY_ADMIN, agencyId: 'ag1' },
        { title: 'New Event Bonus', terms: 'Special terms' },
      );
      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          agencyId: 'ag1',
          title: 'New Event Bonus',
        }),
      );
      expect(res.title).toBe('New Event Bonus');
    });
  });

  describe('updateRewardCard', () => {
    it('throws NotFoundException if card does not exist', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      await expect(
        service.updateRewardCard(
          { role: UserRole.AGENCY_ADMIN, agencyId: 'ag1' },
          'invalid-id',
          { title: 'Updated' },
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException if agencyId does not match', async () => {
      mockRepo.findOne.mockResolvedValue({ id: 'card-1', agencyId: 'other-agency' });
      await expect(
        service.updateRewardCard(
          { role: UserRole.AGENCY_ADMIN, agencyId: 'ag1' },
          'card-1',
          { title: 'Updated' },
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('allows super admin to update any card', async () => {
      mockRepo.findOne.mockResolvedValue({ id: 'card-1', agencyId: 'other-agency' });
      const updated = await service.updateRewardCard(
        { role: UserRole.SUPER_ADMIN },
        'card-1',
        { title: 'Super Admin Edit' },
      );
      expect(updated.title).toBe('Super Admin Edit');
    });
  });

  describe('toggleStatus', () => {
    it('toggles isActive status', async () => {
      mockRepo.findOne.mockResolvedValue({ id: 'card-1', agencyId: 'ag1', isActive: true });
      const res = await service.toggleStatus(
        { role: UserRole.AGENCY_ADMIN, agencyId: 'ag1' },
        'card-1',
        false,
      );
      expect(res.isActive).toBe(false);
    });
  });

  describe('deleteRewardCard', () => {
    it('deletes card when authorized', async () => {
      mockRepo.findOne.mockResolvedValue({ id: 'card-1', agencyId: 'ag1' });
      const res = await service.deleteRewardCard(
        { role: UserRole.AGENCY_ADMIN, agencyId: 'ag1' },
        'card-1',
      );
      expect(mockRepo.remove).toHaveBeenCalled();
      expect(res.message).toContain('মুছে ফেলা হয়েছে');
    });
  });

  describe('claimReward', () => {
    it('acknowledges claim request', async () => {
      const res = await service.claimReward('u1', 'card-1');
      expect(res.success).toBe(true);
      expect(res.cardId).toBe('card-1');
    });
  });
});
