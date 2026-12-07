// The fiat currencies a widget quotes in, in the order of the /new keyboard.
export const FIAT = ["USD", "EUR", "RUB", "UAH", "KZT", "UZS", "TRY", "BRL", "INR", "IDR", "CNY", "GBP"] as const;
export type Fiat = (typeof FIAT)[number];

export const isFiat = (code: string): code is Fiat => (FIAT as readonly string[]).includes(code);

// Binance trades these against USDT, and USDT stands for the dollar: EURUSDT gives dollars for a euro, USDTTRY lira
// for a dollar. Ruble, hryvnia, and pound pairs are on a break, the rest Binance doesn't list: the Bank of Russia
// covers them.
export const BINANCE_FIAT: Readonly<Partial<Record<Fiat, { pair: string; inverse: boolean }>>> = {
  EUR: { pair: "EURUSDT", inverse: true },
  TRY: { pair: "USDTTRY", inverse: false },
  BRL: { pair: "USDTBRL", inverse: false },
  IDR: { pair: "USDTIDR", inverse: false },
  KZT: { pair: "USDTKZT", inverse: false },
};

export const CBR_FIAT: readonly Fiat[] = FIAT.filter((code) => code !== "USD" && !BINANCE_FIAT[code]);

// The Bank of Russia gives rubles for a unit: a dollar in another currency goes through the ruble.
export const dollarIn = (rubles: Readonly<Record<string, number>>, quote: string): number | undefined => {
  const dollar = rubles["USD"];
  if (dollar === undefined) return undefined;
  if (quote === "RUB") return dollar;
  const unit = rubles[quote];
  return unit ? dollar / unit : undefined;
};
