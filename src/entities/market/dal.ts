import { type Database, insertNew } from "#shared/db/index.ts";
import type { Candle, Resolution } from "#shared/providers/index.ts";

export type CandleDal = ReturnType<typeof createCandleDal>;

// Closed candles for a warm start. `symbol` names the exchange and the pair: `binance:BTCUSDT`.
export const createCandleDal = (db: Database) => ({
  since: async (symbol: string, resolution: Resolution, from: number): Promise<Candle[]> => {
    const rows: { open_time: unknown; close: unknown }[] = await db.sql`
      SELECT open_time, close FROM candles
      WHERE symbol = ${symbol} AND resolution = ${resolution} AND open_time >= ${from}
      ORDER BY open_time`;
    return rows.map((row) => ({ time: Number(row.open_time), close: Number(row.close) }));
  },
  save: (symbol: string, resolution: Resolution, candles: readonly Candle[]) =>
    insertNew(
      db,
      "candles",
      candles.map(({ time, close }) => ({ symbol, resolution, open_time: time, close })),
    ),
  prune: async (symbol: string, resolution: Resolution, before: number) => {
    await db.sql`DELETE FROM candles WHERE symbol = ${symbol} AND resolution = ${resolution} AND open_time < ${before}`;
  },
});
createCandleDal.inject = ["db"] as const;
