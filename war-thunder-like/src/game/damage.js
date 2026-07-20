export class DamageSystem {
  static calculatePenetration(shellType, armorThickness, angleRad) {
    const effectiveArmor = armorThickness / Math.max(0.1, Math.cos(angleRad));
    switch (shellType) {
      case 'AP': return { penetration: 120, damage: 25, afterEffect: 'fragment' };
      case 'HEAT': return { penetration: 100, damage: 30, afterEffect: 'jet' };
      case 'HE': return { penetration: 30, damage: 15, afterEffect: 'splash' };
      default: return { penetration: 0, damage: 0 };
    }
  }
}
