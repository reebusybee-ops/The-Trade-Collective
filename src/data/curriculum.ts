export type CurriculumChapter = { title: string; minutes: number };
export type CurriculumSection = {
  order: number;
  roman: string;
  title: string;
  subtitle: string;
  description: string;
  totalMinutes: number;
  videoCount: number;
  priceLabel: string;
  chapters: CurriculumChapter[];
};

export const CURRICULUM_SECTIONS: CurriculumSection[] = [
  {
    order: 1, roman: "I", title: "THE JAPANESE CANDLESTICK BIBLE",
    subtitle: "62 patterns, context and risk – the language price speaks.",
    description: "The history and anatomy of the candle, how to read it and why context decides everything. Then all 62 patterns – single-candle, two-candle, three-candle and continuation patterns – with a chart, criteria, psychology and a trading plan. Finally: candles in real trading, risk, example trades, the mistakes and a reference table.",
    totalMinutes: 111, videoCount: 14, priceLabel: "Free",
    chapters: [
      { title: "Foreword and the history of candlesticks", minutes: 5 },
      { title: "Anatomy of a candle", minutes: 2 },
      { title: "How to read candles", minutes: 3 },
      { title: "Context is everything", minutes: 5 },
      { title: "Single candles", minutes: 19 },
      { title: "Two-candle patterns", minutes: 24 },
      { title: "Three-candle patterns", minutes: 24 },
      { title: "Continuation and multi-candle patterns", minutes: 11 },
      { title: "Candles in real trading", minutes: 4 },
      { title: "Trading plan and risk management", minutes: 3 },
      { title: "Example trades step by step", minutes: 8 },
      { title: "The 10 most common mistakes", minutes: 2 },
      { title: "Reference table of all patterns", minutes: 1 },
      { title: "Glossary of terms", minutes: 2 }
    ]
  },
  {
    order: 2, roman: "II", title: "THE CHART PATTERN BIBLE",
    subtitle: "38 patterns – reversal, continuation, bilateral and harmonic.",
    description: "Trend, levels, breakouts and how to measure the target. Then all 38 chart patterns – reversal, continuation, bilateral and harmonic – with an illustration from the book, criteria, psychology and a trading plan. Finally: patterns in real trading, risk, eight example trades on gold, the mistakes and a reference table.",
    totalMinutes: 76, videoCount: 14, priceLabel: "From $100",
    chapters: [
      { title: "Foreword and what a chart pattern is", minutes: 4 },
      { title: "The basics: trend, levels and lines", minutes: 2 },
      { title: "Breakouts, the retest and measuring the target", minutes: 2 },
      { title: "The rules of a valid pattern", minutes: 1 },
      { title: "Reversal patterns", minutes: 22 },
      { title: "Continuation patterns", minutes: 16 },
      { title: "Bilateral patterns", minutes: 4 },
      { title: "Harmonic patterns", minutes: 9 },
      { title: "Patterns in real trading", minutes: 2 },
      { title: "Trading plan and risk management", minutes: 2 },
      { title: "Example trades step by step", minutes: 7 },
      { title: "The 10 most common mistakes", minutes: 2 },
      { title: "Reference table of all patterns", minutes: 1 },
      { title: "Glossary of terms", minutes: 2 }
    ]
  },
  {
    order: 3, roman: "III", title: "THE MARKET STRUCTURE BIBLE",
    subtitle: "Trend, BOS and CHoCH, levels and zones, liquidity – and six ready-made setups.",
    description: "Swing points, trend and market phases, BOS and CHoCH, internal and external structure and multi-timeframe analysis. Then five levels: support and resistance, the key levels in gold, supply and demand zones, order blocks and FVG, trendlines and channels, liquidity, ranges and Wyckoff, Fibonacci and pivot points, breakouts and confluence. Finally: six setups step by step, an analysis routine, risk, the mistakes and a reference guide.",
    totalMinutes: 59, videoCount: 14, priceLabel: "From $250",
    chapters: [
      { title: "Foreword and what market structure is", minutes: 5 },
      { title: "Trend and market phases", minutes: 3 },
      { title: "BOS and CHoCH – breaks of structure", minutes: 4 },
      { title: "Internal and external structure, multiple timeframes", minutes: 4 },
      { title: "Support and resistance", minutes: 3 },
      { title: "Key levels in gold and dynamic levels", minutes: 4 },
      { title: "Supply and demand zones, order blocks and FVG", minutes: 3 },
      { title: "Trendlines and channels", minutes: 3 },
      { title: "Liquidity, ranges and Wyckoff", minutes: 5 },
      { title: "Fibonacci and pivot points", minutes: 4 },
      { title: "Breakouts, retests and confluence", minutes: 3 },
      { title: "Six setups step by step", minutes: 7 },
      { title: "Analysis routine and risk management", minutes: 4 },
      { title: "Mistakes, reference and glossary", minutes: 8 }
    ]
  },
  {
    order: 4, roman: "IV", title: "INDICATORS FROM A TO Z",
    subtitle: "Moving averages, MACD, RSI, Bollinger, ATR, Ichimoku, ADX, volume – and five ready-made systems.",
    description: "What an indicator is and how to choose one. Then all the main indicators – moving averages, MACD, RSI, Stochastic, CCI and Williams %R, Bollinger Bands, ATR, Keltner and Donchian, Ichimoku, Parabolic SAR and SuperTrend, ADX and DMI, volume, OBV, VWAP and Volume Profile: how they are calculated, what they show, when signals they give and where the traps are. Finally: divergences, how to combine indicators, five systems with example trades, the settings for gold, common mistakes and a reference guide.",
    totalMinutes: 48, videoCount: 14, priceLabel: "From $400",
    chapters: [
      { title: "Foreword and what an indicator is", minutes: 5 },
      { title: "Moving Averages", minutes: 2 },
      { title: "MACD", minutes: 2 },
      { title: "RSI – Relative Strength Index", minutes: 3 },
      { title: "Stochastic, CCI and Williams %R", minutes: 3 },
      { title: "Bollinger Bands", minutes: 2 },
      { title: "ATR, Keltner and Donchian channels", minutes: 3 },
      { title: "Ichimoku, Parabolic SAR and SuperTrend", minutes: 4 },
      { title: "ADX, volume, VWAP and Volume Profile", minutes: 4 },
      { title: "Divergences – the complete guide", minutes: 2 },
      { title: "How to combine indicators", minutes: 2 },
      { title: "Five systems with example trades", minutes: 4 },
      { title: "XAUUSD settings and the 15 most common mistakes", minutes: 4 },
      { title: "Reference and glossary", minutes: 6 }
    ]
  },
  {
    order: 5, roman: "V", title: "ELLIOTT WAVES AND FIBONACCI",
    subtitle: "Fibonacci, the 5-3 cycle, three rules, corrections – and five trading setups.",
    description: "The history and mathematics of Fibonacci: retracements, extensions, projections, clusters and time zones. Then the Wave Principle – the 5-3 cycle and the degrees, the three unbreakable rules and the guidelines, the character of each wave, extensions, truncations and diagonals, the zigzag, flat, triangle and combinations, the ratios between the waves. Finally: counting step by step, Elliott with indicators, five trading setups, a full XAUUSD example, the mistakes and a reference.",
    totalMinutes: 47, videoCount: 14, priceLabel: "From $600",
    chapters: [
      { title: "Foreword and the history of Fibonacci and Elliott", minutes: 5 },
      { title: "Fibonacci numbers and tools", minutes: 5 },
      { title: "The basics of the Wave Principle", minutes: 3 },
      { title: "The three unbreakable rules", minutes: 2 },
      { title: "The guidelines", minutes: 2 },
      { title: "The character of each wave", minutes: 2 },
      { title: "Impulse variations", minutes: 2 },
      { title: "Corrective patterns", minutes: 4 },
      { title: "Fibonacci ratios between the waves", minutes: 2 },
      { title: "How to count the waves and use Elliott with indicators", minutes: 3 },
      { title: "Five trading setups", minutes: 6 },
      { title: "Full example: an XAUUSD cycle step by step", minutes: 4 },
      { title: "The most common mistakes", minutes: 2 },
      { title: "Reference and glossary", minutes: 5 }
    ]
  },
  {
    order: 6, roman: "VI", title: "ORDER BLOCKS FROM A TO Z",
    subtitle: "The criteria, the types, the entry and the confluence – and five trading setups.",
    description: "What exactly an order block is and why it works: structure, displacement and liquidity, the anatomy of the zone and the checklist that tells a valid OB from an ordinary candle. Then marking and refinement, the types – reversal, continuation, breaker, mitigation, rejection and propulsion – the entry, the stop and the target, confluence with FVG, OTE and killzone, multi-timeframe analysis and when the zone fails. Finally: five setups, gold, trade management, a full example step by step, the mistakes and a reference.",
    totalMinutes: 47, videoCount: 14, priceLabel: "From $800",
    chapters: [
      { title: "Preface and what an order block is", minutes: 4 },
      { title: "The necessary foundations", minutes: 2 },
      { title: "Anatomy of an order block", minutes: 2 },
      { title: "Criteria for a valid order block", minutes: 2 },
      { title: "How to mark an order block", minutes: 1 },
      { title: "Types of order blocks", minutes: 3 },
      { title: "Entry, stop and target", minutes: 2 },
      { title: "Confluence: what makes an order block strong", minutes: 2 },
      { title: "Multi-timeframe analysis", minutes: 1 },
      { title: "When an order block fails", minutes: 1 },
      { title: "Five setups step by step", minutes: 6 },
      { title: "Order blocks in gold and trade management", minutes: 3 },
      { title: "A full example step by step", minutes: 3 },
      { title: "Mistakes, reference and glossary", minutes: 7 }
    ]
  },
  {
    order: 7, roman: "VII", title: "FVG AND LIQUIDITY FROM A TO Z",
    subtitle: "Where price has left a gap and where it is drawn – and five setups to trade.",
    description: "What a Fair Value Gap is and why the market returns to it: the anatomy, consequent encroachment, the reactions, the types of imbalance – IFVG, BPR, liquidity void, volume imbalance and opening gaps – which FVG is strong, the entry, the stop and the target. Then liquidity: BSL and SSL, its types, internal and external liquidity, sweep versus run, inducement and Power of 3. Finally: five setups, gold by session, a full example from one day, the mistakes and a reference.",
    totalMinutes: 51, videoCount: 14, priceLabel: "From $1,000",
    chapters: [
      { title: "Preface and what a Fair Value Gap is", minutes: 3 },
      { title: "Anatomy of an FVG", minutes: 2 },
      { title: "How price reacts to an FVG", minutes: 1 },
      { title: "Types of imbalance", minutes: 2 },
      { title: "Which FVG is strong and which is weak", minutes: 2 },
      { title: "Entry, stop and target with an FVG", minutes: 1 },
      { title: "What liquidity is", minutes: 2 },
      { title: "Types of liquidity", minutes: 2 },
      { title: "Sweep versus run", minutes: 2 },
      { title: "Inducement", minutes: 1 },
      { title: "Power of 3 (AMD)", minutes: 1 },
      { title: "Five setups with FVG and liquidity", minutes: 8 },
      { title: "FVG and liquidity in gold, and a full example", minutes: 4 },
      { title: "Mistakes, reference and glossary", minutes: 7 }
    ]
  },
  {
    order: 8, roman: "VIII", title: "SMC FROM A TO Z",
    subtitle: "The whole system: structure, liquidity, POI, sessions – and five entry models.",
    description: "What Smart Money Concepts is and how everything works together: market structure – BOS, CHoCH, strong and weak points – the dealing range, premium, discount and OTE, liquidity, order blocks, FVG and choosing the POI. Then Wyckoff, the sessions and Power of 3, SMT divergence and top-down analysis with daily bias. Finally: five entry models, risk management, a full example on XAUUSD, a trading plan, the mistakes and a reference.",
    totalMinutes: 53, videoCount: 14, priceLabel: "From $1,000",
    chapters: [
      { title: "Preface and what SMC is", minutes: 4 },
      { title: "Market structure in SMC", minutes: 3 },
      { title: "Dealing range, premium, discount and OTE", minutes: 2 },
      { title: "Liquidity", minutes: 3 },
      { title: "Order blocks", minutes: 3 },
      { title: "FVG and imbalances", minutes: 3 },
      { title: "POI – how to choose the zone", minutes: 3 },
      { title: "Wyckoff and SMC", minutes: 3 },
      { title: "Sessions, killzones and Power of 3", minutes: 3 },
      { title: "SMT divergence and daily bias", minutes: 4 },
      { title: "Five entry models", minutes: 7 },
      { title: "Risk management and a full example", minutes: 5 },
      { title: "Trading plan and daily routine", minutes: 3 },
      { title: "Mistakes, reference and glossary", minutes: 8 }
    ]
  }
];

export const moduleNameFor = (section: CurriculumSection) =>
  `${String(section.order).padStart(2, "0")} · ${section.title}`;
