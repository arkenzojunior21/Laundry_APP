import prisma from '@shared/prisma';
import { AppError } from '@shared/errors';
import { safeJsonParse } from '@shared/utils';

export class CampaignService {
  /**
   * Get campaigns for store
   */
  async getCampaigns(storeId: string, params: {
    isActive?: boolean;
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const { isActive, page, limit, sortBy, sortOrder = 'desc' } = params;

    const where: any = { storeId };
    if (isActive !== undefined) where.isActive = isActive;

    const [campaigns, total] = await Promise.all([
      prisma.campaign.findMany({
        where,
        orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.campaign.count({ where }),
    ]);

    return {
      data: campaigns.map((c) => ({
        ...c,
        applicableOutletIds: safeJsonParse(c.applicableOutletIds, []),
        applicableServiceIds: safeJsonParse(c.applicableServiceIds, []),
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  /**
   * Get single campaign
   */
  async getCampaignById(campaignId: string) {
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
    });
    if (!campaign) throw new AppError('Campaign not found', 404, 'CAMPAIGN_NOT_FOUND');

    return {
      ...campaign,
      applicableOutletIds: safeJsonParse(campaign.applicableOutletIds, []),
      applicableServiceIds: safeJsonParse(campaign.applicableServiceIds, []),
    };
  }

  /**
   * Create campaign
   */
  async createCampaign(storeId: string, data: {
    code: string;
    name: string;
    discountType: 'PERCENTAGE' | 'FIXED';
    discountValue: number;
    minOrderAmount?: number;
    maxDiscountAmount?: number;
    validFrom: Date;
    validUntil: Date;
    usageLimit?: number;
    applicableOutletIds?: string[];
    applicableServiceIds?: string[];
  }) {
    const existing = await prisma.campaign.findFirst({
      where: { storeId, code: data.code },
    });
    if (existing) throw new AppError('Campaign code already exists', 409, 'CODE_EXISTS');

    return prisma.campaign.create({
      data: {
        ...data,
        storeId,
        applicableOutletIds: JSON.stringify(data.applicableOutletIds || []),
        applicableServiceIds: JSON.stringify(data.applicableServiceIds || []),
      },
    });
  }

  /**
   * Update campaign
   */
  async updateCampaign(campaignId: string, data: Partial<{
    name: string;
    discountType: 'PERCENTAGE' | 'FIXED';
    discountValue: number;
    minOrderAmount: number;
    maxDiscountAmount: number;
    validFrom: Date;
    validUntil: Date;
    usageLimit: number;
    isActive: boolean;
    applicableOutletIds: string[];
    applicableServiceIds: string[];
  }>) {
    const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!campaign) throw new AppError('Campaign not found', 404, 'CAMPAIGN_NOT_FOUND');

    return prisma.campaign.update({
      where: { id: campaignId },
      data: {
        ...data,
        applicableOutletIds: data.applicableOutletIds ? JSON.stringify(data.applicableOutletIds) : undefined,
        applicableServiceIds: data.applicableServiceIds ? JSON.stringify(data.applicableServiceIds) : undefined,
      },
    });
  }

  /**
   * Delete campaign
   */
  async deleteCampaign(campaignId: string) {
    await prisma.campaign.delete({ where: { id: campaignId } });
    return { success: true };
  }

  /**
   * Validate and calculate campaign discount
   */
  async validateCampaign(data: {
    code: string;
    storeId: string;
    orderAmount: number;
    outletId?: string;
    serviceIds?: string[];
    userId: string;
  }) {
    const campaign = await prisma.campaign.findFirst({
      where: { storeId: data.storeId, code: data.code, isActive: true },
    });
    if (!campaign) throw new AppError('Invalid campaign code', 400, 'INVALID_CAMPAIGN');

    // Check validity period
    const now = new Date();
    if (campaign.validFrom > now || campaign.validUntil < now) {
      throw new AppError('Campaign expired or not yet active', 400, 'CAMPAIGN_EXPIRED');
    }

    // Check usage limit
    if (campaign.usedCount >= campaign.usageLimit) {
      throw new AppError('Campaign usage limit reached', 400, 'USAGE_LIMIT_REACHED');
    }

    // Check user hasn't used this campaign
    const userUsage = await prisma.campaignUsage.findFirst({
      where: { campaignId: campaign.id, userId: data.userId },
    });
    if (userUsage) throw new AppError('You have already used this campaign', 400, 'ALREADY_USED');

    // Check minimum order amount
    if (campaign.minOrderAmount && data.orderAmount < campaign.minOrderAmount) {
      throw new AppError(
        `Minimum order amount is ${campaign.minOrderAmount}`,
        400,
        'MIN_ORDER_NOT_MET'
      );
    }

    // Check applicable outlets
    const applicableOutlets = safeJsonParse<string[]>(campaign.applicableOutletIds, []);
    if (applicableOutlets.length > 0 && data.outletId && !applicableOutlets.includes(data.outletId)) {
      throw new AppError('Campaign not valid for this outlet', 400, 'OUTLET_NOT_APPLICABLE');
    }

    // Check applicable services
    const applicableServices = safeJsonParse<string[]>(campaign.applicableServiceIds, []);
    if (applicableServices.length > 0 && data.serviceIds) {
      const hasValidService = data.serviceIds.some((id) => applicableServices.includes(id));
      if (!hasValidService) {
        throw new AppError('Campaign not valid for selected services', 400, 'SERVICE_NOT_APPLICABLE');
      }
    }

    // Calculate discount
    let discountApplied = 0;
    if (campaign.discountType === 'PERCENTAGE') {
      discountApplied = (data.orderAmount * campaign.discountValue) / 100;
    } else {
      discountApplied = campaign.discountValue;
    }

    // Apply max discount cap
    if (campaign.maxDiscountAmount && discountApplied > campaign.maxDiscountAmount) {
      discountApplied = campaign.maxDiscountAmount;
    }

    return {
      campaign: {
        id: campaign.id,
        code: campaign.code,
        name: campaign.name,
        discountType: campaign.discountType,
        discountValue: campaign.discountValue,
      },
      discountApplied: Math.round(discountApplied * 100) / 100,
    };
  }

  /**
   * Apply campaign to order (increment usage)
   */
  async applyCampaign(campaignId: string, orderId: string, userId: string, discountApplied: number) {
    return prisma.$transaction(async (tx) => {
      // Increment campaign usage
      await tx.campaign.update({
        where: { id: campaignId },
        data: { usedCount: { increment: 1 } },
      });

      // Record usage
      await tx.campaignUsage.create({
        data: {
          campaignId,
          orderId,
          userId,
          discountApplied,
        },
      });
    });
  }
}

export const campaignService = new CampaignService();