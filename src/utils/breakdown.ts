import { OneOfOneCard } from '../types/oneOfOne';

export type DriverBreakdown = {
  driverName: string;
  parallels: {
    parallelName: string;
    foundCount: number;
    totalCount: number;
  }[];
};

export function calculateBreakdown(cards: OneOfOneCard[]): DriverBreakdown[] {
  const breakdownMap = new Map<string, Map<string, { found: number; total: number }>>();

  cards.forEach((card) => {
    if (!breakdownMap.has(card.driverName)) {
      breakdownMap.set(card.driverName, new Map());
    }

    const driverMap = breakdownMap.get(card.driverName)!;

    card.parallels.forEach((parallel) => {
      if (parallel.isOneOfOne) {
        if (!driverMap.has(parallel.name)) {
          driverMap.set(parallel.name, { found: 0, total: 0 });
        }

        const stats = driverMap.get(parallel.name)!;
        stats.total += 1;
        if (parallel.isOneOfOneFound) {
          stats.found += 1;
        }
      }
    });
  });

  const result: DriverBreakdown[] = [];

  breakdownMap.forEach((parallelMap, driverName) => {
    const parallels = Array.from(parallelMap.entries()).map(([parallelName, stats]) => ({
      parallelName,
      foundCount: stats.found,
      totalCount: stats.total,
    }));

    result.push({
      driverName,
      parallels,
    });
  });

  return result.sort((a, b) => a.driverName.localeCompare(b.driverName));
}
