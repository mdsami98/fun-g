import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RewardCard } from './entities/reward-card.entity';
import { CreateRewardCardDto } from './dto/create-reward-card.dto';
import { UpdateRewardCardDto } from './dto/update-reward-card.dto';
import { UserRole } from '../common/enums/user-role.enum';

export interface DefaultCardPreset {
  title: string;
  statusBadge: string;
  terms: string;
  iconKey: string;
  themeColor: string;
  watermark: string;
  buttonText: string;
  rewardAmount: string;
  expiresInHours: number;
  sortOrder: number;
}

export const DEFAULT_PRESET_CARDS: DefaultCardPreset[] = [
  {
    title: 'আমাদের প্রতিদিনের টপ-আপ ড্রতে একটি iPhone 17 Pro Max...',
    statusBadge: 'অসম্পূর্ণ',
    terms: 'প্রতিদিনের ন্যূনতম ডিপোজিট ৫০০ টাকা সম্পন্ন করলেই দৈনিক লাকি ড্রতে অংশ নেওয়ার টিকিট পাওয়া যাবে। প্রতিদিন রাত ১২টায় ফলাফল প্রকাশিত হয়।',
    iconKey: 'wheel',
    themeColor: 'crimson',
    watermark: 'wheel',
    buttonText: 'দাবি করুন',
    rewardAmount: '0.00',
    expiresInHours: 23.33,
    sortOrder: 1,
  },
  {
    title: 'লাকি রিচার্জ বোনাস',
    statusBadge: 'অসম্পূর্ণ',
    terms: 'যেকোনো রিচার্জে অতিরিক্ত ১০% ইনস্ট্যান্ট ক্যাশ বোনাস সরাসরি মূল ওয়ালেটে যোগ হবে।',
    iconKey: 'slot',
    themeColor: 'crimson',
    watermark: 'slot',
    buttonText: 'দাবি করুন',
    rewardAmount: '50.00',
    expiresInHours: 23.33,
    sortOrder: 2,
  },
  {
    title: 'দৈনিক ফ্রি স্পিন পুরস্কার',
    statusBadge: 'অসম্পূর্ণ',
    terms: 'প্রতিদিন লগইন করে বিনামূল্যে ১টি লাকি স্পিন সুযোগ উপভোগ করুন এবং আকর্ষণীয় ক্যাশ রিওয়ার্ড জিতুন।',
    iconKey: 'gift',
    themeColor: 'orange-red',
    watermark: 'gift',
    buttonText: 'দাবি করুন',
    rewardAmount: '20.00',
    expiresInHours: 47.33,
    sortOrder: 3,
  },
  {
    title: 'সোনার ডিম ভেঙে জিতুন বড় পুরস্কার',
    statusBadge: 'অসম্পূর্ণ',
    terms: 'নির্দিষ্ট বেটিং লক্ষ্যমাত্রা পূরণ করে সোনার ডিম ভেঙে আকর্ষণীয় নগদ অর্থ ও জেনুইন গিফট জিতুন।',
    iconKey: 'egg',
    themeColor: 'gold',
    watermark: 'egg',
    buttonText: 'দাবি করুন',
    rewardAmount: '100.00',
    expiresInHours: 167.33,
    sortOrder: 4,
  },
  {
    title: 'অ্যাপটি ডাউনলোড করার জন্য সর্বোচ্চ বোনাস',
    statusBadge: 'অসম্পূর্ণ',
    terms: 'অফিসিয়াল মোবাইল অ্যাপ ইনস্টল করে অ্যাকাউন্ট লগইন করলেই সরাসরি বোনাস ব্যালেন্স প্রদান করা হবে।',
    iconKey: 'phone',
    themeColor: 'crimson',
    watermark: 'phone',
    buttonText: 'দাবি করুন',
    rewardAmount: '50.00',
    expiresInHours: 719.33,
    sortOrder: 5,
  },
];

@Injectable()
export class RewardCardsService {
  constructor(
    @InjectRepository(RewardCard)
    private readonly rewardRepo: Repository<RewardCard>,
  ) {}

  /** Seed default presets for an agency if they have no cards yet */
  async seedDefaultsForAgency(agencyId: string | null): Promise<RewardCard[]> {
    const existing = await this.rewardRepo.count({
      where: agencyId ? { agencyId } : {},
    });
    if (existing > 0) {
      return this.rewardRepo.find({
        where: agencyId ? { agencyId } : {},
        order: { sortOrder: 'ASC', createdAt: 'ASC' },
      });
    }

    const now = Date.now();
    const created: RewardCard[] = [];
    for (const p of DEFAULT_PRESET_CARDS) {
      const card = this.rewardRepo.create({
        agencyId,
        title: p.title,
        statusBadge: p.statusBadge,
        terms: p.terms,
        iconKey: p.iconKey,
        themeColor: p.themeColor,
        watermark: p.watermark,
        buttonText: p.buttonText,
        rewardAmount: p.rewardAmount,
        expiresAt: new Date(now + p.expiresInHours * 3600 * 1000),
        sortOrder: p.sortOrder,
        isActive: true,
      });
      created.push(await this.rewardRepo.save(card));
    }
    return created;
  }

  /** Player/Public: fetch active reward cards for agency */
  async getActiveRewardCards(agencyId?: string | null): Promise<RewardCard[]> {
    let cards: RewardCard[] = [];
    if (agencyId) {
      cards = await this.rewardRepo.find({
        where: { agencyId, isActive: true },
        order: { sortOrder: 'ASC', createdAt: 'ASC' },
      });
    }

    // Fallback to global cards if agency has none
    if (cards.length === 0) {
      cards = await this.rewardRepo.find({
        where: { isActive: true },
        order: { sortOrder: 'ASC', createdAt: 'ASC' },
      });
    }

    // If still none in DB, return computed presets so UI always looks complete
    if (cards.length === 0) {
      const now = Date.now();
      return DEFAULT_PRESET_CARDS.map((p, idx) => ({
        id: `preset-${idx + 1}`,
        agencyId: agencyId || null,
        agency: null,
        title: p.title,
        statusBadge: p.statusBadge,
        terms: p.terms,
        iconKey: p.iconKey,
        themeColor: p.themeColor,
        watermark: p.watermark,
        buttonText: p.buttonText,
        rewardAmount: p.rewardAmount,
        expiresAt: new Date(now + p.expiresInHours * 3600 * 1000),
        sortOrder: p.sortOrder,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));
    }

    return cards;
  }

  /** Agency Admin lists reward cards */
  async getAgencyRewardCards(agencyId: string | null): Promise<RewardCard[]> {
    if (!agencyId) {
      return this.rewardRepo.find({
        order: { sortOrder: 'ASC', createdAt: 'ASC' },
      });
    }

    const cards = await this.rewardRepo.find({
      where: { agencyId },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });

    if (cards.length === 0) {
      // Auto seed defaults so agency immediately has cards to customize
      return this.seedDefaultsForAgency(agencyId);
    }

    return cards;
  }

  /** Agency Admin creates a new reward card */
  async createRewardCard(
    creator: { userId: string; role: string; agencyId?: string | null },
    dto: CreateRewardCardDto,
  ): Promise<RewardCard> {
    if (!dto.title || dto.title.trim().length === 0) {
      throw new BadRequestException('কার্ডের শিরোনাম দেওয়া আবশ্যক।');
    }

    const isSuperAdmin = creator.role === UserRole.SUPER_ADMIN;
    const agencyId = isSuperAdmin ? null : (creator.agencyId || null);

    const card = this.rewardRepo.create({
      agencyId,
      title: dto.title.trim(),
      statusBadge: dto.statusBadge || 'অসম্পূর্ণ',
      terms: dto.terms || '',
      iconKey: dto.iconKey || 'wheel',
      themeColor: dto.themeColor || 'crimson',
      watermark: dto.watermark || dto.iconKey || 'wheel',
      buttonText: dto.buttonText || 'দাবি করুন',
      rewardAmount: dto.rewardAmount != null ? Number(dto.rewardAmount).toFixed(2) : '0.00',
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
      sortOrder: dto.sortOrder != null ? dto.sortOrder : 0,
      isActive: dto.isActive !== undefined ? dto.isActive : true,
    });

    return this.rewardRepo.save(card);
  }

  /** Agency Admin updates a reward card */
  async updateRewardCard(
    user: { role: string; agencyId?: string | null },
    id: string,
    dto: UpdateRewardCardDto,
  ): Promise<RewardCard> {
    const card = await this.rewardRepo.findOne({ where: { id } });
    if (!card) {
      throw new NotFoundException('পুরস্কার কার্ডটি খুঁজে পাওয়া যায়নি।');
    }

    if (user.role !== UserRole.SUPER_ADMIN && card.agencyId !== user.agencyId) {
      throw new ForbiddenException('এই কার্ডটি পরিবর্তনের অনুমতি আপনার নেই।');
    }

    if (dto.title !== undefined) card.title = dto.title.trim();
    if (dto.statusBadge !== undefined) card.statusBadge = dto.statusBadge;
    if (dto.terms !== undefined) card.terms = dto.terms;
    if (dto.iconKey !== undefined) card.iconKey = dto.iconKey;
    if (dto.themeColor !== undefined) card.themeColor = dto.themeColor;
    if (dto.watermark !== undefined) card.watermark = dto.watermark;
    if (dto.buttonText !== undefined) card.buttonText = dto.buttonText;
    if (dto.rewardAmount !== undefined) card.rewardAmount = Number(dto.rewardAmount).toFixed(2);
    if (dto.expiresAt !== undefined) card.expiresAt = dto.expiresAt ? new Date(dto.expiresAt) : null;
    if (dto.sortOrder !== undefined) card.sortOrder = dto.sortOrder;
    if (dto.isActive !== undefined) card.isActive = dto.isActive;

    return this.rewardRepo.save(card);
  }

  /** Agency Admin toggles status */
  async toggleStatus(
    user: { role: string; agencyId?: string | null },
    id: string,
    isActive: boolean,
  ): Promise<RewardCard> {
    const card = await this.rewardRepo.findOne({ where: { id } });
    if (!card) {
      throw new NotFoundException('পুরস্কার কার্ডটি খুঁজে পাওয়া যায়নি।');
    }

    if (user.role !== UserRole.SUPER_ADMIN && card.agencyId !== user.agencyId) {
      throw new ForbiddenException('এই কার্ডটি পরিবর্তনের অনুমতি আপনার নেই।');
    }

    card.isActive = isActive;
    return this.rewardRepo.save(card);
  }

  /** Agency Admin deletes a reward card */
  async deleteRewardCard(
    user: { role: string; agencyId?: string | null },
    id: string,
  ): Promise<{ message: string }> {
    const card = await this.rewardRepo.findOne({ where: { id } });
    if (!card) {
      throw new NotFoundException('পুরস্কার কার্ডটি খুঁজে পাওয়া যায়নি।');
    }

    if (user.role !== UserRole.SUPER_ADMIN && card.agencyId !== user.agencyId) {
      throw new ForbiddenException('এই কার্ডটি মুছে ফেলার অনুমতি আপনার নেই।');
    }

    await this.rewardRepo.remove(card);
    return { message: 'পুরস্কার কার্ডটি সফলভাবে মুছে ফেলা হয়েছে।' };
  }

  /** Player claims a reward card ("আপাতত কিছুই হবে না" — acknowledged) */
  async claimReward(userId: string, cardId: string) {
    return {
      success: true,
      message: 'আপনার দাবি সফলভাবে জমা হয়েছে!',
      cardId,
      userId,
    };
  }
}
