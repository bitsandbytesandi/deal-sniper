import { Offer, DiscountRule, LandedCostBreakdown } from '@deal-sniper/types';

export class DiscountStackEngine {
  private rules: DiscountRule[] = [];

  registerRule(rule: DiscountRule): void {
    this.rules.push(rule);
  }

  calculateFinalPrice(basePrice: number, discounts: any[] = []) {
    let finalPrice = basePrice;
    return {
      originalPrice: basePrice,
      finalPrice: finalPrice,
      totalSavings: basePrice - finalPrice,
    };
  }

  /**
   * Compute TRUE LANDED COST greedily by rule priority
   */
  computeLandedCost(offer: Offer): LandedCostBreakdown {
    const applicableRules = this.rules
      .filter((r) => r.appliesIf(offer) && (!r.expiresAt || r.expiresAt > new Date()))
      .sort((a, b) => b.priority - a.priority);

    let basePrice = offer.price;
    let couponsDeducted = 0;
    let cashbackValue = 0;
    let rewardValue = 0;
    const appliedRules: string[] = [];

    for (const rule of applicableRules) {
      appliedRules.push(rule.id);

      switch (rule.valueType) {
        case 'FIXED':
          couponsDeducted += rule.value;
          break;
        case 'PERCENTAGE':
          couponsDeducted += (basePrice * rule.value) / 100;
          break;
        case 'CASHBACK_PERCENT':
          cashbackValue += ((basePrice - couponsDeducted) * rule.value) / 100;
          break;
        case 'REWARD_POINTS':
          rewardValue += rule.value;
          break;
      }
    }

    const trueLandedCost = Math.max(0, basePrice - couponsDeducted - cashbackValue - rewardValue);

    return {
      originalPrice: basePrice,
      couponsDeducted,
      cashbackValue,
      rewardValue,
      trueLandedCost,
      appliedRules,
    };
  }
}
