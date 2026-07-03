// 种子随机数（mulberry32）—— 用于程序化纹理/地图的稳定生成

export class RNG {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** [0,1) 浮点 */
  next(): number {
    this.state |= 0;
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** [min,max) 整数 */
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min)) + min;
  }

  /** [min,max) 浮点 */
  nextRange(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  /** 概率 p 返回 true */
  chance(p: number): boolean {
    return this.next() < p;
  }
}
