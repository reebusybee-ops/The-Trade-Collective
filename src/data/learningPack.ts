import { CURRICULUM_SECTIONS, moduleNameFor } from "./curriculum";

export type VisualType = "candles" | "patterns" | "structure" | "indicators" | "elliott" | "order-block" | "liquidity" | "smc";
export type SeedQuestion = {
  question_text: string; option_a: string; option_b: string; option_c: string; option_d: string;
  correct_option: "A" | "B" | "C" | "D"; explanation: string; sort_order: number;
};
export type LessonPack = {
  module_name: string; lesson_number: number; title: string; summary: string;
  content_md: string; video_script: string; visual_type: VisualType; visual_caption: string;
  questions: SeedQuestion[];
};

type Concept = { explanation: string; steps: string[]; example: string; limits: string; mistakes: string[]; drill: string };

const CONCEPTS: Array<{ match: RegExp; concept: Concept }> = [
  {match:/anatomy|body|wick|shadow|open, high|ohlc/i, concept:{
    explanation:"A candlestick summarizes one completed time interval using four prices: open, high, low and close. The real body spans the open and close. The upper and lower shadows show how far price travelled beyond the body before the interval ended. The candle's timeframe matters: an M5 candle summarizes five minutes, while an H1 candle summarizes one hour.",
    steps:["Identify the open and close to determine candle direction.","Mark the high and low to understand the full range.","Compare body size with the total range and note where the close sits.","Read the candle alongside nearby swing points and key levels."],
    example:"Hypothetical XAUUSD H1 candle: open 2,400, high 2,406, low 2,397 and close 2,404. The body is 4 points, the full range is 9 points, and the close is near the high. This shows buyers held more ground by the close; it does not guarantee the next candle rises.",
    limits:"A candle does not reveal every order or participant. It records traded prices on the chart's data feed, not a complete view of global gold order flow.",
    mistakes:["Calling every long wick a reversal signal.","Ignoring whether a candle has closed.","Comparing candle sizes without accounting for timeframe and volatility."],
    drill:"Draw one bullish and one bearish candle. Label O, H, L and C, then describe what the closing location says without forecasting the next bar."
  }},
  {match:/how to read|reading candle|close location/i, concept:{
    explanation:"Read a candle through its direction, real-body size, wick placement, full range and closing location. A close near the high means price finished near the top of that interval; a close near the low means it finished near the bottom. These are observations about that interval, not automatic buy or sell instructions.",
    steps:["Wait for the candle to finish.","Compare the body and wicks with the previous several candles.","Locate the candle relative to trend, range boundaries and support/resistance.","Look for follow-through or a structural break before acting."],
    example:"A hypothetical M15 XAUUSD candle briefly breaks beneath a prior low but closes back above it with a lower wick. Record the rejection, then wait to see whether a later candle confirms strength.",
    limits:"The same shape can appear in a trend, a range or during a news spike. Context changes its significance.",
    mistakes:["Entering while the candle is still forming.","Treating candle colour as proof of future direction.","Ignoring the surrounding price structure."],
    drill:"Classify ten closed candles by body size, wick placement and close location. Add one sentence describing context for each."
  }},
  {match:/context|foreword|what .*is|history|introduction|preface/i, concept:{
    explanation:"This chapter introduces the framework and the reason traders study it. Treat the named concept as a way to organize chart observations, not as a guaranteed market forecast. Begin with the instrument, timeframe, market condition and level being studied.",
    steps:["Define the concept in plain language.","Identify the price information used to recognize it.","Describe the conditions where it is most relevant.","State what would confirm, weaken or invalidate the interpretation.","Record examples and counterexamples."],
    example:"On a historical XAUUSD chart, describe the concept before the move develops. Mark the relevant swing or zone, then replay forward and record whether the expected behavior appeared.",
    limits:"Educational frameworks simplify a complex market. Different traders may use different naming conventions, so write down the exact rules used in this course.",
    mistakes:["Memorizing a label without knowing its criteria.","Treating one successful example as proof of an edge.","Ignoring cases where the concept fails."],
    drill:"Explain the concept in three sentences, then find one chart example that fits and one that does not."
  }},
  {match:/single candle|hammer|doji|shooting star|marubozu|spinning top/i, concept:{
    explanation:"Single-candle patterns describe the relationship between the real body and shadows. A doji has a very small body relative to its range and can indicate balance or indecision. A hammer-like candle has a relatively long lower shadow and a body near the top of its range; a shooting-star shape has a relatively long upper shadow and a body near the bottom. Names describe shape; location and confirmation decide whether the pattern matters.",
    steps:["Identify the candle's body-to-range proportions.","Check the direction of the preceding move.","Mark nearby support, resistance or liquidity.","Wait for a close or follow-through that confirms the proposed reaction.","Define invalidation beyond the relevant extreme."],
    example:"A hammer-shaped candle appears after a decline into a previously marked support area on XAUUSD. A conservative plan waits for price to break the candle high; a close through the low weakens the bullish interpretation.",
    limits:"Pattern definitions vary slightly by source. A hammer in the middle of a range may have little practical significance.",
    mistakes:["Trading the pattern in isolation.","Calling a candle a hammer without checking its proportions.","Assuming a rejection wick means a reversal is confirmed."],
    drill:"Find a hammer, shooting star and doji on completed charts. Record the prior trend, location, confirmation and invalidation."
  }},
  {match:/two-candle|engulf|harami|piercing|dark.cloud|tweezer|inside bar|outside bar/i, concept:{
    explanation:"Two-candle patterns compare adjacent candles to show whether the second interval changed the balance shown by the first. An engulfing pattern compares real bodies; a harami places a smaller real body within the prior body; an inside bar is contained within the prior candle's range. The details of each definition should be applied consistently.",
    steps:["Mark the first candle's body and range.","Compare the second candle using the pattern's exact rule.","Check whether the pair formed at a meaningful location.","Wait for confirmation and define the invalidation point."],
    example:"After a decline into a demand area, a bullish engulfing candle covers the prior real body. It signals a stronger close, but a trader still waits for follow-through and sizes risk from a defined stop.",
    limits:"A two-candle pattern can fail quickly in a strong opposing trend or in a noisy range.",
    mistakes:["Confusing body engulfing with full-range engulfing.","Ignoring location and prior direction.","Entering before the second candle closes."],
    drill:"Find one engulfing pattern and one inside bar. Measure their bodies and ranges and write the exact criteria used."
  }},
  {match:/three.candle|morning star|evening star|three white|three black|continuation and multi/i, concept:{
    explanation:"Three-candle patterns evaluate a sequence rather than a single bar. A morning-star style formation often shows selling pressure, a pause and a strong bullish recovery; an evening-star style formation describes the opposite sequence. Continuation sequences show a pause followed by renewed movement in the prior direction.",
    steps:["Identify the initial directional candle.","Describe the pause or transition candle.","Check whether the third candle confirms the change in control.","Relate the sequence to a prior level and larger trend.","Set invalidation beyond the pattern's meaningful extreme."],
    example:"A decline into XAUUSD support is followed by a small-bodied candle and then a bullish candle that closes deeply into the first candle's body. The sequence suggests a possible shift; confirmation and risk planning remain necessary.",
    limits:"Gaps used in textbook equity patterns may be uncommon in continuously traded FX/CFD charts. Adapt definitions to the instrument.",
    mistakes:["Requiring an equity-style gap on a continuous market.","Ignoring the completed sequence.","Treating a three-candle name as an entry signal."],
    drill:"Replay three-candle sequences on a historical chart and annotate the role of each candle."
  }},
  {match:/pattern|breakout|retest|neckline|flag|pennant|triangle|head and shoulders|harmonic|double top|double bottom|wedge|rectangle/i, concept:{
    explanation:"Chart patterns organize price swings into recognizable structures. A pattern should have clear boundaries, meaningful swing points and a defined confirmation rule. Reversal patterns describe a possible transition; continuation patterns describe a pause within a trend; bilateral structures can resolve either way. A pattern name is not confirmation.",
    steps:["Start with the trend and important horizontal levels.","Mark only the swings that define the structure.","Draw the pattern boundaries before the breakout occurs.","Wait for the pattern-specific trigger, such as a completed close beyond a neckline or boundary.","Set an invalidation level and check for nearby obstacles before projecting a target."],
    example:"A hypothetical XAUUSD rectangle is 12 points high. A completed close above the range can trigger a bullish scenario; the 12-point measured move is only a projection and may be blocked by higher-timeframe resistance.",
    limits:"Patterns are subjective and can fail. Harmonic ratios and measured moves are reference tools, not promises of a specific target.",
    mistakes:["Drawing boundaries after the breakout.","Calling any two highs a double top before the neckline breaks.","Ignoring a nearby opposing level or invalidation."],
    drill:"Mark one reversal, one continuation and one bilateral pattern. Record trigger, invalidation and target logic before viewing the outcome."
  }},
  {match:/market structure|trend|bos|choch|swing|internal|external|support and resistance|daily bias/i, concept:{
    explanation:"Market structure describes the sequence of meaningful swing highs and lows. Higher highs and higher lows commonly describe an uptrend; lower highs and lower lows commonly describe a downtrend. A break of structure (BOS) is often used for a break in the direction of an established swing sequence, while change of character (CHoCH) is often used for an initial break against it. State the swing and candle-close rules you use.",
    steps:["Choose the higher timeframe that defines the wider context.","Mark meaningful external swing highs and lows.","Describe whether price is trending or ranging.","Identify the exact swing whose break would confirm continuation or challenge the trend.","Use a lower timeframe for execution only after the higher-timeframe scenario is clear."],
    example:"On hypothetical XAUUSD H1, price forms a higher high and holds a higher low. A close above the prior high may be bullish BOS; a later close below the protected higher low may signal a bearish CHoCH under the chosen rules.",
    limits:"Swing selection is timeframe-dependent. A small M5 break can be an internal fluctuation inside an intact H4 trend.",
    mistakes:["Mixing swing points from different timeframes.","Calling every wick a BOS.","Changing the definition of a protected swing after the fact."],
    drill:"Label external and internal swings on H4, H1 and M15. Write which timeframe sets bias, setup location and entry trigger."
  }},
  {match:/indicator|moving average|macd|rsi|stochastic|cci|williams|bollinger|atr|keltner|donchian|ichimoku|parabolic|supertrend|adx|volume|obv|vwap/i, concept:{
    explanation:"An indicator transforms price, volume or other inputs into a derived series. Indicators commonly describe trend, momentum, volatility or participation. They summarize information already present in their inputs; they do not provide certainty or replace price structure. Know what is calculated, how it responds and when it tends to fail.",
    steps:["Identify the data and lookback used by the indicator.","Define the one job it has in the trading plan.","Check the market condition where its output is meaningful.","Compare its signal with price structure and nearby levels.","Test the complete rule set, including costs and losing examples."],
    example:"If XAUUSD RSI reads 74 during a strong rally, it describes elevated recent momentum, not an automatic short. A trader waits for price structure to weaken before changing bias.",
    limits:"Indicator behavior depends on settings, timeframe and data feed. Broker tick volume is not the same as centralized exchange volume.",
    mistakes:["Treating thresholds as automatic buy/sell commands.","Combining several indicators that measure nearly the same thing.","Optimizing settings to fit past charts only."],
    drill:"Write down the indicator's inputs, purpose, limitation and one example where its signal should be ignored."
  }},
  {match:/elliott|wave|fibonacci|retracement|extension|correction|impulse/i, concept:{
    explanation:"Fibonacci tools measure retracements and projections between selected swings. Elliott Wave analysis is a framework that labels motive and corrective sequences. In a standard impulse count, wave 2 does not retrace beyond the start of wave 1; wave 3 is not the shortest among waves 1, 3 and 5; and wave 4 generally does not overlap wave 1 territory, except in diagonal structures. These are analytical frameworks, not predictive laws.",
    steps:["Select objective swing anchors before drawing Fibonacci tools.","Label the possible motive or corrective sequence.","Check mandatory impulse rules before applying softer guidelines.","Keep an alternate count while ambiguity remains.","Define the price level that invalidates the preferred count."],
    example:"On a hypothetical XAUUSD impulse, measure wave 1 and a possible wave 2 retracement. If the proposed wave 2 moves beyond the origin of wave 1, the standard impulse count is invalid regardless of a nearby Fibonacci ratio.",
    limits:"Wave counts can be subjective and several counts may fit the same chart. Fibonacci levels do not cause price to reverse.",
    mistakes:["Forcing five waves into every move.","Treating guidelines as mandatory rules.","Changing swing anchors to rescue an invalid count."],
    drill:"Create a primary and alternate wave count on a completed chart and state the exact level that invalidates each."
  }},
  {match:/order block|breaker|mitigation|rejection|propulsion|ob\b|supply and demand/i, concept:{
    explanation:"An order block is a discretionary SMC chart label commonly applied to a selected opposing candle or small base before a strong displacement that breaks a meaningful swing. It is not proof that a bank placed a specific order there. A useful definition requires a structural event, consistent zone boundaries and an invalidation rule.",
    steps:["Identify the meaningful swing that was broken.","Confirm a decisive displacement and locate its origin.","Mark the final opposing candle or base using one consistent boundary convention.","Check higher-timeframe location and whether the zone is fresh or already mitigated.","Wait for a return and a defined trigger; place invalidation beyond the zone's failure point."],
    example:"After a hypothetical bullish XAUUSD displacement closes above an H1 swing high, mark the last bearish candle as a candidate bullish block. If price later returns, use an M5 confirmation trigger rather than assuming the zone must hold.",
    limits:"Order-block definitions vary across educators. Retail charts do not reveal actual institutional inventory or intent.",
    mistakes:["Marking every opposing candle as an order block.","Changing zone boundaries between trades.","Entering on touch without structure, trigger or stop logic."],
    drill:"Find five candidate blocks, mark the broken swing and displacement, then reject any zone that fails your written checklist."
  }},
  {match:/fair value gap|\bfvg\b|imbalance|liquidity void|consequent encroachment|inverse|\bifvg\b|bpr|sweep|run|inducement|power of 3|amd|buy.side|sell.side/i, concept:{
    explanation:"A Fair Value Gap (FVG) is commonly identified in a three-candle sequence when the first and third candles' ranges do not overlap in one direction. A bullish gap exists when candle three's low is above candle one's high; a bearish gap exists when candle three's high is below candle one's low. The gap is a chart area, not a promise that price must return to it. Liquidity is commonly mapped around obvious highs, lows and range boundaries.",
    steps:["Identify the three completed candles and check the exact first-to-third non-overlap condition.","Mark the gap's upper and lower boundaries and midpoint if your method uses it.","Locate the gap relative to market structure, liquidity and higher-timeframe levels.","Wait for a retracement and a defined price-action trigger.","Define invalidation and skip the trade when the stop or target is not practical."],
    example:"A hypothetical bullish XAUUSD sequence has candle one's high at 2,400 and candle three's low at 2,402. The 2-point gap is a candidate bullish FVG. If price retraces into it, the trader still needs confirmation; a gap does not have to fill.",
    limits:"FVG and liquidity terminology is used differently by different communities. The exact resting orders are not visible on an ordinary retail candlestick chart.",
    mistakes:["Assuming every FVG must be filled.","Calling every wick beyond a high a liquidity sweep.","Entering without a clear structural shift or invalidation."],
    drill:"Mark ten three-candle sequences, verify the gap mathematically, then record whether price partially filled, fully filled or never returned."
  }},
  {match:/smc|smart money|wyckoff|killzone|session|smt|point of interest|\bpoi\b|ote/i, concept:{
    explanation:"Smart Money Concepts (SMC) groups chart-reading ideas such as structure, liquidity, displacement, order blocks, FVGs, dealing ranges and sessions. These labels can help organize a plan, but they do not reveal the intentions or positions of banks. Separate observable price facts from your interpretation.",
    steps:["Use a higher timeframe to map external structure and the current dealing range.","Mark obvious buy-side and sell-side liquidity pools.","Select one or two points of interest with a clear structural reason.","Wait for displacement or a lower-timeframe structure shift that confirms the scenario.","Set invalidation, risk and target before entry; keep an alternative scenario."],
    example:"A possible XAUUSD long scenario begins with a sweep beneath a prior low, upward displacement that breaks a short-term high, and a retracement into a bullish FVG within a higher-timeframe area. Each step must occur; none should be assumed in advance.",
    limits:"SMC is not a single standardized institutional methodology. Session times depend on daylight saving and broker time, while correlation and divergence are not constant.",
    mistakes:["Claiming to know what institutions are doing from a candle label.","Marking too many zones and calling every move manipulation.","Using a killzone or premium/discount location as an entry by itself."],
    drill:"For one session, record higher-timeframe bias, liquidity map, selected point of interest, trigger, invalidation and the final result. Include days with no setup."
  }}
];

const QUESTION_BANKS: Record<number, Array<Omit<SeedQuestion,"sort_order">>> = {
1:[
{question_text:"What determines the useful meaning of a candlestick pattern?",option_a:"Its name alone",option_b:"Its location, preceding move and confirmation",option_c:"The candle colour only",option_d:"The chart background",correct_option:"B",explanation:"A pattern is descriptive. Location, trend, key levels and confirmation determine whether it is relevant."},
{question_text:"What does the upper shadow represent?",option_a:"The range above the candle's real body up to the high",option_b:"The distance from open to close",option_c:"The next candle's expected high",option_d:"The volume traded at the ask",correct_option:"A",explanation:"The upper shadow extends from the top of the real body to the period's high."},
{question_text:"A candle closes above its open. What does that tell you?",option_a:"The next candle must rise",option_b:"The market is guaranteed bullish",option_c:"The candle is bullish for that completed interval",option_d:"Sellers placed no orders",correct_option:"C",explanation:"It only describes the relationship between open and close in that interval."},
{question_text:"Why should a trader wait for the candle to close?",option_a:"A forming candle can change its body and wick before completion",option_b:"The spread disappears at the close",option_c:"All indicators become leading",option_d:"The next candle is already known",correct_option:"A",explanation:"During formation, price can move and change the candle's final shape."},
{question_text:"Which is the most responsible use of a candle pattern?",option_a:"Increase leverage because the shape looks strong",option_b:"Enter before the close",option_c:"Ignore the stop if the pattern is famous",option_d:"Use a defined trigger, invalidation and position size",correct_option:"D",explanation:"A complete plan includes confirmation, invalidation and risk control."}
],
2:[
{question_text:"What makes a chart pattern more objectively identifiable?",option_a:"A name chosen after the move",option_b:"Clear swing points and boundaries defined before the breakout",option_c:"As many trendlines as possible",option_d:"A prediction from one candle",correct_option:"B",explanation:"Clear boundaries and swing points reduce hindsight drawing and subjective interpretation."},
{question_text:"What confirms a neckline-based reversal pattern under a close-confirmation method?",option_a:"A wick touching the neckline",option_b:"A moving-average cross only",option_c:"A completed candle closing beyond the neckline",option_d:"A second test of the shoulder",correct_option:"C",explanation:"The specified trigger is a completed close beyond the neckline."},
{question_text:"A symmetrical triangle is usually treated as:",option_a:"A structure that can break in either direction",option_b:"A guaranteed bullish continuation",option_c:"A guaranteed bearish reversal",option_d:"A signal to enter at the apex",correct_option:"A",explanation:"A bilateral pattern does not establish direction until a boundary is broken."},
{question_text:"What is a measured-move target?",option_a:"A guaranteed take-profit price",option_b:"The exact next session high",option_c:"A stop based on account size",option_d:"A projection based on a pattern's measured height or distance",correct_option:"D",explanation:"It is a projection method, not a promise that price will reach the level."},
{question_text:"Why should nearby higher-timeframe levels be checked before taking a breakout?",option_a:"They remove market risk",option_b:"They may obstruct the projected move or cause a reaction",option_c:"They guarantee a retest",option_d:"They determine the correct candle colour",correct_option:"B",explanation:"A nearby opposing level can limit the available target space."}
],
3:[
{question_text:"In a typical uptrend, which swing sequence is expected?",option_a:"Lower highs and lower lows",option_b:"Equal highs with random lows only",option_c:"Higher highs and higher lows",option_d:"No identifiable swings",correct_option:"C",explanation:"Higher highs and higher lows are the conventional structure of an uptrend."},
{question_text:"What does BOS commonly describe?",option_a:"A break in the direction of the established swing sequence",option_b:"Any wick through a minor candle",option_c:"A volume indicator cross",option_d:"A guaranteed reversal",correct_option:"A",explanation:"BOS is commonly used for a structural break that supports continuation of the existing direction."},
{question_text:"What does CHoCH commonly flag?",option_a:"A confirmed long-term trend forever",option_b:"A change in spread",option_c:"A candle with no wick",option_d:"An initial break against the prevailing structure",correct_option:"D",explanation:"CHoCH is commonly used for an early structural break against the existing sequence."},
{question_text:"Why separate internal from external structure?",option_a:"To remove the need for stops",option_b:"A small swing can change without the larger trend changing",option_c:"Internal swings always override higher timeframes",option_d:"External structure only exists on M1",correct_option:"B",explanation:"Small swings can be pullbacks inside a wider trend, so timeframe scale matters."},
{question_text:"What should be done before using a liquidity sweep as a reversal idea?",option_a:"Assume every stop was triggered",option_b:"Enter as soon as the wick appears",option_c:"Wait for rejection or structural confirmation and define invalidation",option_d:"Ignore the larger trend",correct_option:"C",explanation:"A breach alone cannot distinguish rejection from acceptance; follow-through matters."}
],
4:[
{question_text:"What does RSI above a conventional overbought threshold prove?",option_a:"Price must reverse immediately",option_b:"Momentum has been strong by the RSI calculation; it is not an automatic short",option_c:"A bearish BOS has occurred",option_d:"Volume is falling",correct_option:"B",explanation:"Overbought describes a momentum reading. Strong trends can remain overbought."},
{question_text:"What is ATR primarily used to describe?",option_a:"Volatility or average range",option_b:"The market's guaranteed direction",option_c:"The exact number of buyers",option_d:"Future support levels",correct_option:"A",explanation:"ATR estimates recent true range and is a volatility measure, not a directional signal."},
{question_text:"What does MACD compare in its standard form?",option_a:"Two RSI thresholds",option_b:"Yesterday's high and low",option_c:"Two exponential moving averages and a signal average",option_d:"Bid volume and ask volume from all markets",correct_option:"C",explanation:"MACD is built from the difference between two EMAs and a signal line."},
{question_text:"Why can several oscillators give redundant signals?",option_a:"They all use future prices",option_b:"They remove market volatility",option_c:"They are exchange order books",option_d:"They may transform similar price and momentum inputs",correct_option:"D",explanation:"Adding multiple related oscillators may repeat the same information rather than add independent evidence."},
{question_text:"What is important when interpreting broker tick volume on a CFD chart?",option_a:"It is identical to total centralized global gold volume",option_b:"It reflects activity on that feed and is not a complete centralized volume record",option_c:"It predicts the next candle direction",option_d:"It replaces price structure",correct_option:"B",explanation:"CFD tick volume is feed-specific and should not be described as a complete global exchange volume record."}
],
5:[
{question_text:"Which is a mandatory rule for a standard Elliott impulse count?",option_a:"Wave 2 must retrace at least 90% of wave 1",option_b:"Wave 4 must always be longer than wave 2",option_c:"Wave 3 must be the shortest wave",option_d:"Wave 2 cannot move beyond the start of wave 1",correct_option:"D",explanation:"A standard impulse count is invalid if wave 2 retraces beyond the origin of wave 1."},
{question_text:"What does a Fibonacci retracement measure?",option_a:"A pullback's proportion relative to a prior swing",option_b:"The amount of global volume",option_c:"The guaranteed reversal time",option_d:"The spread between bid and ask",correct_option:"A",explanation:"Retracement levels compare the size of a pullback with the measured impulse."},
{question_text:"What is the usual basic Elliott motive/corrective cycle?",option_a:"Three motive waves and five corrective waves",option_b:"Five motive waves and three corrective waves",option_c:"Four waves in every market phase",option_d:"Seven equal candles",correct_option:"B",explanation:"The basic model describes a five-wave motive move and a three-wave corrective move."},
{question_text:"Why keep an alternate Elliott count?",option_a:"To guarantee a winning trade",option_b:"To avoid using invalidation",option_c:"Several wave interpretations can fit before price clarifies the structure",option_d:"To make Fibonacci tools unnecessary",correct_option:"C",explanation:"Wave counts are interpretive and may remain ambiguous until later price action resolves them."},
{question_text:"What is the correct role of a Fibonacci ratio?",option_a:"A guaranteed reversal signal",option_b:"A substitute for a stop-loss",option_c:"Proof of institutional activity",option_d:"A proportional reference that should be checked against structure",correct_option:"D",explanation:"Ratios can help compare swings but do not force a market reaction."}
],
6:[
{question_text:"What makes a candle a stronger order-block candidate in this course framework?",option_a:"It is the last opposing candle before displacement that breaks meaningful structure",option_b:"It is any candle with a long wick",option_c:"It is the largest candle on the chart",option_d:"It appears at a round number",correct_option:"A",explanation:"The structural event and displacement give the candidate its context; a candle shape alone is insufficient."},
{question_text:"What should be decided before marking order-block zones?",option_a:"The profit target after the trade",option_b:"A consistent rule for the zone's proximal and distal boundaries",option_c:"A different rule for every setup",option_d:"The next candle's direction",correct_option:"B",explanation:"Consistent boundaries make examples and invalidation testable."},
{question_text:"How should an order block be described?",option_a:"Proof of a bank's resting order",option_b:"A guaranteed support or resistance",option_c:"A discretionary chart zone tied to a defined structural event",option_d:"An official exchange indicator",correct_option:"C",explanation:"Retail chart labels do not prove who placed orders; the zone is a model for analysis."},
{question_text:"Where should a stop generally be placed in an order-block setup?",option_a:"At a random fixed number of points",option_b:"Where the trade idea is invalidated under the written rules",option_c:"At the entry price every time",option_d:"No stop is needed",correct_option:"B",explanation:"A stop should correspond to a level that invalidates the setup, and position size should reflect its distance."},
{question_text:"What should a trader do if price decisively invalidates the marked zone?",option_a:"Widen the stop to keep the idea alive",option_b:"Rename it without reviewing the rules",option_c:"Average into the losing position",option_d:"Retire the original premise and reassess",correct_option:"D",explanation:"A failed zone is information. The original idea should be considered invalid under its defined criteria."}
],
7:[
{question_text:"How is a bullish FVG commonly identified?",option_a:"Candle three's low is above candle one's high",option_b:"All three candles close at the same price",option_c:"Candle two has no body",option_d:"A moving average crosses a price line",correct_option:"A",explanation:"The gap lies between candle one's high and candle three's low when those prices do not overlap."},
{question_text:"What does a liquidity sweep commonly describe?",option_a:"A guaranteed market reversal",option_b:"A brief breach of an obvious level followed by rejection",option_c:"A fixed spread expansion",option_d:"A completed measured move",correct_option:"B",explanation:"The defining feature is the breach followed by rejection; a sustained break and hold is different."},
{question_text:"Where is buy-side liquidity commonly mapped?",option_a:"Below obvious lows",option_b:"At every moving average",option_c:"Above obvious highs",option_d:"Only inside candle bodies",correct_option:"C",explanation:"Buy-side liquidity is commonly mapped above obvious highs where stops or orders may cluster."},
{question_text:"Does every FVG have to be filled?",option_a:"Yes, every gap must be revisited",option_b:"Only during London",option_c:"Only on H1",option_d:"No; price may partially fill it, fully fill it or never return",correct_option:"D",explanation:"An FVG is an observed chart area, not a promise that price will revisit it."},
{question_text:"What is essential before taking an FVG/liquidity entry?",option_a:"A gap name alone",option_b:"A defined context, trigger, invalidation and risk plan",option_c:"The assumption that institutions manipulated price",option_d:"Removing all nearby levels",correct_option:"B",explanation:"The chart concept must be converted into testable entry, exit and risk rules."}
],
8:[
{question_text:"What is Smart Money Concepts best treated as in this course?",option_a:"A verified display of every bank's positions",option_b:"A guaranteed trading signal system",option_c:"A group of chart-reading frameworks that must be defined and tested",option_d:"An exchange-regulated order-flow feed",correct_option:"C",explanation:"SMC is a collection of retail chart-reading frameworks, not direct access to institutional positions."},
{question_text:"What is premium in a selected dealing range?",option_a:"The upper half above equilibrium",option_b:"The lower half below equilibrium",option_c:"The range's total volume",option_d:"The prior day's close only",correct_option:"A",explanation:"Premium is the upper half of a measured range; discount is the lower half."},
{question_text:"What is a point of interest (POI) meant to represent?",option_a:"Any candle with a large body",option_b:"A selected area where the trader will watch for a defined setup",option_c:"A guaranteed entry price",option_d:"The exact location of every institutional order",correct_option:"B",explanation:"A POI is a candidate area for observation and confirmation, not an automatic order."},
{question_text:"What should be checked when using session or killzone timing?",option_a:"That the same clock time applies in every season",option_b:"That a move is guaranteed during the window",option_c:"Only the candle colour",option_d:"The correct timezone, daylight-saving changes and news context",correct_option:"D",explanation:"Session windows depend on timezone and daylight-saving changes, while news can change volatility."},
{question_text:"What does SMT divergence compare?",option_a:"Two unrelated indicator colours",option_b:"A candle's open and close",option_c:"Related markets' swing behavior for a possible mismatch",option_d:"A broker's leverage and margin",correct_option:"C",explanation:"SMT divergence compares correlated or related instruments; relationships can vary and are not guaranteed."}
]
};

function getConcept(title: string, section: number): Concept {
  if (/glossary|reference table|reference guide/i.test(title)) return {
    explanation:"A reference chapter standardizes the language and rules used throughout the course. A useful entry names the concept, lists the observable criteria, states the context where it may matter, and records confirmation and invalidation. A glossary defines terms without promising that a setup will work.",
    steps:["Write a short definition using observable chart language.","List the exact criteria and any timeframe assumptions.","Add a confirmation rule and an invalidation rule.","Include a counterexample so the definition is not stretched to fit every chart."],
    example:"For a bullish FVG, a reference entry records the first candle's high, the third candle's low, the non-overlap condition, the midpoint if used, and what price behavior would invalidate the trade idea.",
    limits:"Different trading educators may use similar terms with different definitions. Follow one consistent rule set and document it.",
    mistakes:["Mixing two definitions under one label.","Recording only successful chart examples.","Treating a quick reference as a substitute for risk planning."],
    drill:"Build a one-page reference card for the chapter with definition, criteria, context, confirmation, invalidation and one failure example."
  };
  if (/common mistakes|mistakes/i.test(title)) return {
    explanation:"A mistake review compares the written setup rules with the actual decision. Separate an analytical error (the setup did not qualify), an execution error (the setup qualified but the trade was managed incorrectly) and a normal losing result (the rules were followed but the market did not move as expected).",
    steps:["Read the original plan before reviewing the outcome.","Check whether every entry condition was present at the decision point.","Check position size, stop placement and exit management.","Label the error without changing the original rules after the fact.","Choose one process improvement to test on future examples."],
    example:"A trader enters an XAUUSD pattern before the candle closes, even though the plan requires a confirmed close. The loss is linked to an execution error: the entry rule was not followed.",
    limits:"One or two trades cannot establish whether a strategy has an edge. Review a meaningful sample and include skipped trades and losing examples.",
    mistakes:["Changing the rules to make a past trade look valid.","Calling every loss a mistake.","Ignoring process errors after a winning trade."],
    drill:"Audit ten historical trades and classify each as valid win, valid loss, analytical error or execution error."
  };
  if (/risk management|trading plan|trade management|analysis routine|daily routine/i.test(title)) return {
    explanation:"A trading plan turns a chart idea into a controlled decision. It states the market condition, setup criteria, entry trigger, invalidation, position size, maximum account risk, target logic and no-trade conditions. Risk is calculated before the trade, not after it begins moving.",
    steps:["Define the setup and the evidence required before entry.","Choose the technical invalidation level.","Calculate the stop distance and position size for the pre-set risk limit.","Check spread, volatility, session and nearby obstacles.","Record the plan and do not widen risk to rescue a failed idea."],
    example:"If an illustrative XAUUSD setup has a stop 4 dollars away, size the position so a stop-out loses no more than the amount allowed by the trading plan. The exact lot size depends on the broker's contract specification and account currency.",
    limits:"Leverage magnifies gains and losses. Contract size, tick value, margin and spread differ by broker and product; confirm the platform specification before calculating a position.",
    mistakes:["Choosing lot size before deciding the stop.","Moving the stop farther away after entry.","Trading through abnormal spreads or major releases without a plan."],
    drill:"Write a one-page plan with setup, trigger, invalidation, risk cap, target, session filter and a clear no-trade rule."
  };
  if (/example trades|full example|step by step|five setups|six setups/i.test(title)) return {
    explanation:"A worked trade is a replay exercise, not a signal. It should show what the chart looked like before entry, which criteria were satisfied, what remained uncertain and where the idea would be invalidated. Do not use information that appeared after entry to justify the original decision.",
    steps:["Freeze the chart at the moment the setup first appears.","Mark the context, relevant level and setup criteria.","Define the trigger, entry, stop, target and position size.","Write what would make you skip the trade.","Replay the next candles and compare the result with the original plan."],
    example:"On a historical XAUUSD chart, mark a prior swing level, wait for the pattern or structure trigger defined in the lesson, calculate the invalidation distance and then replay forward. Note whether the plan was followed regardless of outcome.",
    limits:"A single example cannot establish a win rate or guarantee future performance. Keep a sample that includes failed and missed setups.",
    mistakes:["Showing only ideal winning charts.","Moving the entry or stop after seeing the outcome.","Confusing a good decision with a profitable result."],
    drill:"Create three annotated chart replays: one valid winner, one valid loss and one setup that should have been skipped."
  };
  if (/context is everything/i.test(title)) return {
    explanation:"Context is the combination of market structure, trend, location, volatility, timeframe and nearby levels. A familiar candle or pattern can mean different things depending on where it forms. Location and preceding movement come before naming the formation.",
    steps:["Identify whether the market is trending or ranging on the higher timeframe.","Mark the nearest meaningful support, resistance and swing extremes.","Check whether the pattern is with or against the dominant move.","Consider session and volatility conditions.","Wait for confirmation and set invalidation before entry."],
    example:"A hammer-shaped candle at a clearly marked support area after a decline deserves closer study than the same shape in the middle of a tight range. It still requires confirmation.",
    limits:"Context does not remove uncertainty. Several factors can conflict, and a no-trade decision is valid.",
    mistakes:["Treating pattern names as independent signals.","Using only the execution timeframe.","Adding confluences after price has already moved."],
    drill:"Find the same candle pattern in two locations and compare the surrounding trend, level and follow-through."
  };
  if (/continuation|real trading|systems|combine indicators/i.test(title)) return {
    explanation:"A continuation or combined-method lesson is about keeping each tool in a clearly defined role. First identify the existing directional context, then the pause or condition being studied, then the trigger that would show the original move is resuming. If the evidence is mixed, wait rather than forcing a setup.",
    steps:["Define the prior move and the market condition.","Mark the consolidation, signal or tool reading precisely.","Specify what confirms continuation and what invalidates it.","Check target space and risk before entry.","Review both successful and failed examples."],
    example:"During a hypothetical XAUUSD H1 uptrend, price pauses in a contained range. A close above the range can support continuation; a break beneath the impulse base challenges the idea.",
    limits:"A continuation pattern can fail or transition into a range. Indicators and patterns should be tested under different market conditions.",
    mistakes:["Assuming every pause continues the prior trend.","Combining many correlated tools.","Ignoring the invalidation level."],
    drill:"Replay several trend pauses and record which ones continued, failed or became ranges using the same rules."
  };
  const found = CONCEPTS.find(item => item.match.test(title));
  if (found) return found.concept;
  const fallback = [
    "Candlestick formations summarize how price behaved during each completed interval. Use candle anatomy and the surrounding level to distinguish observation from a prediction.",
    "Chart patterns organize price swings into structures with measurable boundaries. Confirm the pattern using its specified trigger and define where the idea fails.",
    "Market structure is a sequence of swings. Identify the relevant timeframe, mark the structural level and wait for a close or follow-through before changing your bias.",
    "Indicators transform price or activity data into summaries of trend, momentum, volatility or participation. Know the calculation and the market condition where it is useful.",
    "Fibonacci and Elliott tools compare swing proportions and possible wave sequences. Keep alternative counts and invalidate a count when its mandatory rules fail.",
    "An order block is a discretionary zone connected to displacement and a structural event. Define its boundaries consistently and do not treat it as proof of institutional orders.",
    "An FVG or liquidity level is a chart reference, not an obligation for price. Require structure, confirmation and a defined invalidation before acting.",
    "SMC combines structure, liquidity, points of interest and timing into a chart-reading framework. Separate observed facts from interpretations and test every entry rule."
  ][section-1];
  return {
    explanation: fallback,
    steps:["Define the term in your own words and state the exact chart conditions used to identify it.","Locate the concept on the higher timeframe before looking for a lower-timeframe trigger.","Record the evidence that supports the interpretation and the evidence that would disprove it.","Set a clear invalidation point and calculate risk before considering an entry."],
    example:"Use a historical XAUUSD chart and mark the relevant swing, zone or indicator reading before viewing the next candles. Treat all prices as illustrative, not a live signal.",
    limits:"This framework is educational and discretionary. Market conditions, broker feed, spread and volatility can change the outcome; no pattern guarantees a profitable trade.",
    mistakes:["Using the label without a written definition.","Ignoring the higher-timeframe context.","Entering without a trigger, invalidation or risk calculation."],
    drill:"Find three examples and one counterexample on historical charts. Annotate the setup before replaying the outcome."
  };
}

function makeNarration(title: string, sectionTitle: string, concept: Concept): string {
  return `Welcome to The Trade Collective. In this lesson, ${title}, from ${sectionTitle}. ${concept.explanation} First, ${concept.steps[0].toLowerCase()} Next, ${concept.steps[1].toLowerCase()} Then, ${concept.steps[2].toLowerCase()} ${concept.example} Remember, this is an educational example, not a live trading signal. ${concept.limits} Your practice task is: ${concept.drill} Review your chart, write down your reasoning and protect your capital. Let's move on only when you can explain the concept clearly.`;
}

function makeContent(title: string, sectionTitle: string, subtitle: string, concept: Concept): string {
  return `# ${title}

## What you should learn
By the end of this chapter, you should be able to explain the concept in plain language, identify it on a completed chart, distinguish a valid example from a weak one, and define what would invalidate your interpretation.

## Core explanation
${concept.explanation}

## A repeatable reading process
${concept.steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}

## Worked XAUUSD example
${concept.example}

> This is a hypothetical teaching example with illustrative prices. It is not a live market analysis, entry signal or promise of a result.

## Limitations and risk
${concept.limits} A chart idea is not a risk plan. Before any trade, define entry conditions, stop or invalidation, position size, maximum account risk and an exit plan. Skip a setup when the stop is impractical or the market is unusually volatile.

## Common mistakes
${concept.mistakes.map(item => `- ${item}`).join("\n")}

## Practice task
${concept.drill}

## Chapter recap
- Explain the term and its exact criteria.
- Read it in the context of trend, levels, timeframe and volatility.
- Require confirmation rather than relying on a label.
- Define invalidation and size the position before entry.

## Course context
**${sectionTitle}** — ${subtitle}

This chapter is part of a structured learning path. Complete the practice task before attempting the checkpoint quiz.`;
}

export function buildLearningPack(): LessonPack[] {
  return CURRICULUM_SECTIONS.flatMap(section => section.chapters.map((chapter, index) => {
    const concept = getConcept(chapter.title, section.order);
    const visual: VisualType[] = ["candles","patterns","structure","indicators","elliott","order-block","liquidity","smc"];
    const visualType = visual[section.order-1];
    const summary = `Learn ${chapter.title.toLowerCase()} with clear criteria, a worked XAUUSD chart example, limitations and a practice exercise.`;
    const content = makeContent(chapter.title, section.title, section.subtitle, concept);
    return {
      module_name: moduleNameFor(section),
      lesson_number: index + 1,
      title: chapter.title,
      summary,
      content_md: content,
      video_script: makeNarration(chapter.title, section.title, concept),
      visual_type: visualType,
      visual_caption: `Illustrative ${section.title.toLowerCase()} teaching diagram for “${chapter.title}”. Compare the visual with the written criteria; all sample prices are hypothetical.`,
      questions: QUESTION_BANKS[section.order].map((item, qIndex) => ({...item, sort_order: qIndex + 1}))
    };
  }));
}
