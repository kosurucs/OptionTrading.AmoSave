export function findNearestStrikeIndex(strikes, spot) {
  if (!Array.isArray(strikes) || !strikes.length) return -1;
  const numericStrikes = strikes
    .map((strike) => Number(strike))
    .filter((strike) => Number.isFinite(strike));
  if (!numericStrikes.length) return -1;

  const numericSpot = Number(spot);
  if (!Number.isFinite(numericSpot) || numericSpot <= 0) return 0;

  let nearestIndex = 0;
  for (let index = 1; index < numericStrikes.length; index += 1) {
    if (
      Math.abs(numericStrikes[index] - numericSpot)
      < Math.abs(numericStrikes[nearestIndex] - numericSpot)
    ) {
      nearestIndex = index;
    }
  }
  return nearestIndex;
}

export const STRATEGY_PRESETS = [
  { key: "long_calls", label: "Long Calls", category: "Singles" },
  { key: "long_puts", label: "Long Puts", category: "Singles" },
  { key: "short_calls", label: "Short Calls", category: "Singles" },
  { key: "short_puts", label: "Short Puts", category: "Singles" },
  { key: "long_straddles", label: "Long Straddle", category: "Straddles" },
  { key: "short_straddles", label: "Short Straddle", category: "Straddles" },
  { key: "long_strangles", label: "Long Strangle", category: "Strangles" },
  { key: "short_strangles", label: "Short Strangle", category: "Strangles" },
  { key: "long_call_spread", label: "Bull Call Spread", category: "Vertical Spreads" },
  { key: "short_call_spread", label: "Bear Call Spread", category: "Vertical Spreads" },
  { key: "long_put_spread", label: "Bear Put Spread", category: "Vertical Spreads" },
  { key: "short_put_spread", label: "Bull Put Spread", category: "Vertical Spreads" },
  { key: "long_call_butterfly", label: "Long Call Butterfly", category: "Butterflies" },
  { key: "short_call_butterfly", label: "Short Call Butterfly", category: "Butterflies" },
  { key: "long_put_butterfly", label: "Long Put Butterfly", category: "Butterflies" },
  { key: "short_put_butterfly", label: "Short Put Butterfly", category: "Butterflies" },
  { key: "iron_condor", label: "Iron Condor", category: "Iron Strategies" },
  { key: "reverse_iron_condor", label: "Reverse Iron Condor", category: "Iron Strategies" },
  { key: "iron_butterfly", label: "Iron Butterfly", category: "Iron Strategies" },
  { key: "reverse_iron_butterfly", label: "Reverse Iron Butterfly", category: "Iron Strategies" },
  { key: "covered_call", label: "Covered Call", category: "Stock & Collar" },
  { key: "protective_put", label: "Protective Put", category: "Stock & Collar" },
  { key: "collar", label: "Collar", category: "Stock & Collar" },
  { key: "cash_secured_put", label: "Cash-Secured Put", category: "Income" },
  { key: "call_back_spread", label: "Call Back Spread", category: "Ratio Spreads" },
  { key: "put_back_spread", label: "Put Back Spread", category: "Ratio Spreads" },
  { key: "call_front_spread", label: "Call Front Spread", category: "Ratio Spreads" },
  { key: "put_front_spread", label: "Put Front Spread", category: "Ratio Spreads" },
  { key: "long_call_condor", label: "Long Call Condor", category: "Condors" },
  { key: "short_call_condor", label: "Short Call Condor", category: "Condors" },
  { key: "long_put_condor", label: "Long Put Condor", category: "Condors" },
  { key: "short_put_condor", label: "Short Put Condor", category: "Condors" },
  { key: "long_call_calendar", label: "Long Call Calendar", category: "Calendars" },
  { key: "short_call_calendar", label: "Short Call Calendar", category: "Calendars" },
  { key: "long_put_calendar", label: "Long Put Calendar", category: "Calendars" },
  { key: "short_put_calendar", label: "Short Put Calendar", category: "Calendars" },
  { key: "long_call_diagonal", label: "Long Call Diagonal", category: "Diagonals" },
  { key: "short_call_diagonal", label: "Short Call Diagonal", category: "Diagonals" },
  { key: "long_put_diagonal", label: "Long Put Diagonal", category: "Diagonals" },
  { key: "short_put_diagonal", label: "Short Put Diagonal", category: "Diagonals" },
];

export function buildPresetLegs({
  preset,
  strikes,
  spot,
  contracts,
  backContracts = [],
  exchange,
  targetPoints,
  stopLossPoints,
}) {
  if (!Array.isArray(strikes) || !strikes.length) return [];
  const spotIndex = findNearestStrikeIndex(strikes, spot);
  if (spotIndex < 0) return [];

  const prev2Index = Math.max(spotIndex - 2, 0);
  const prev1Index = Math.max(spotIndex - 1, 0);
  const next1Index = Math.min(spotIndex + 1, strikes.length - 1);
  const next2Index = Math.min(spotIndex + 2, strikes.length - 1);
  const atm = strikes[spotIndex];
  const prev1 = strikes[prev1Index];
  const prev2 = strikes[prev2Index];
  const next1 = strikes[next1Index];
  const next2 = strikes[next2Index];
  const deepItmCall = strikes[prev2Index];

  const recipes = {
    long_calls: [["BUY", "CE", atm]],
    short_calls: [["SELL", "CE", atm]],
    long_puts: [["BUY", "PE", atm]],
    short_puts: [["SELL", "PE", atm]],
    long_straddles: [["BUY", "CE", atm], ["BUY", "PE", atm]],
    short_straddles: [["SELL", "CE", atm], ["SELL", "PE", atm]],
    long_strangles: [["BUY", "PE", prev1], ["BUY", "CE", next1]],
    short_strangles: [["SELL", "PE", prev1], ["SELL", "CE", next1]],
    long_call_spread: [["BUY", "CE", atm], ["SELL", "CE", next1]],
    short_call_spread: [["SELL", "CE", atm], ["BUY", "CE", next1]],
    long_put_spread: [["BUY", "PE", atm], ["SELL", "PE", prev1]],
    short_put_spread: [["SELL", "PE", atm], ["BUY", "PE", prev1]],
    long_call_butterfly: [["BUY", "CE", prev1], ["SELL", "CE", atm, 2], ["BUY", "CE", next1]],
    short_call_butterfly: [["SELL", "CE", prev1], ["BUY", "CE", atm, 2], ["SELL", "CE", next1]],
    long_put_butterfly: [["BUY", "PE", prev1], ["SELL", "PE", atm, 2], ["BUY", "PE", next1]],
    short_put_butterfly: [["SELL", "PE", prev1], ["BUY", "PE", atm, 2], ["SELL", "PE", next1]],
    iron_condor: [["BUY", "PE", prev2], ["SELL", "PE", prev1], ["SELL", "CE", next1], ["BUY", "CE", next2]],
    reverse_iron_condor: [["SELL", "PE", prev2], ["BUY", "PE", prev1], ["BUY", "CE", next1], ["SELL", "CE", next2]],
    iron_butterfly: [["BUY", "PE", prev1], ["SELL", "PE", atm], ["SELL", "CE", atm], ["BUY", "CE", next1]],
    reverse_iron_butterfly: [["SELL", "PE", prev1], ["BUY", "PE", atm], ["BUY", "CE", atm], ["SELL", "CE", next1]],
    covered_call: [["BUY", "CE", deepItmCall], ["SELL", "CE", next1]],
    protective_put: [["BUY", "CE", deepItmCall], ["BUY", "PE", prev1]],
    collar: [["BUY", "CE", deepItmCall], ["SELL", "CE", next1], ["BUY", "PE", prev1]],
    cash_secured_put: [["SELL", "PE", prev1]],
    call_back_spread: [["SELL", "CE", atm], ["BUY", "CE", next1, 2]],
    put_back_spread: [["BUY", "PE", prev1, 2], ["SELL", "PE", atm]],
    call_front_spread: [["BUY", "CE", atm], ["SELL", "CE", next1, 2]],
    put_front_spread: [["SELL", "PE", prev1, 2], ["BUY", "PE", atm]],
    long_call_condor: [["BUY", "CE", prev2], ["SELL", "CE", prev1], ["SELL", "CE", next1], ["BUY", "CE", next2]],
    short_call_condor: [["SELL", "CE", prev2], ["BUY", "CE", prev1], ["BUY", "CE", next1], ["SELL", "CE", next2]],
    long_put_condor: [["BUY", "PE", prev2], ["SELL", "PE", prev1], ["SELL", "PE", next1], ["BUY", "PE", next2]],
    short_put_condor: [["SELL", "PE", prev2], ["BUY", "PE", prev1], ["BUY", "PE", next1], ["SELL", "PE", next2]],
    long_call_calendar: [["SELL", "CE", atm], ["BUY", "CE", atm]],
    short_call_calendar: [["BUY", "CE", atm], ["SELL", "CE", atm]],
    long_put_calendar: [["SELL", "PE", atm], ["BUY", "PE", atm]],
    short_put_calendar: [["BUY", "PE", atm], ["SELL", "PE", atm]],
    long_call_diagonal: [["SELL", "CE", next1], ["BUY", "CE", atm]],
    short_call_diagonal: [["BUY", "CE", next1], ["SELL", "CE", atm]],
    long_put_diagonal: [["SELL", "PE", prev1], ["BUY", "PE", atm]],
    short_put_diagonal: [["BUY", "PE", prev1], ["SELL", "PE", atm]],
  };

  const normalizedPreset = String(preset || "").trim().toLowerCase()
    .replaceAll(" ", "_")
    .replaceAll("-", "_");
  const presetByLabel = STRATEGY_PRESETS.find(
    (item) => item.label.toLowerCase() === String(preset || "").trim().toLowerCase(),
  );
  const recipeKey = recipes[preset] ? preset : (presetByLabel?.key || normalizedPreset);
  const calendarRecipe = [
    "long_call_calendar",
    "short_call_calendar",
    "long_put_calendar",
    "short_put_calendar",
    "long_call_diagonal",
    "short_call_diagonal",
    "long_put_diagonal",
    "short_put_diagonal",
  ].includes(recipeKey);
  if (calendarRecipe && (!Array.isArray(backContracts) || !backContracts.length)) return [];
  const recipe = recipes[recipeKey] || [];

  return recipe
    .map(([side, type, strike, lots = 1], legIndex) => {
      const isCalendarLeg = [
        "long_call_calendar",
        "short_call_calendar",
        "long_put_calendar",
        "short_put_calendar",
        "long_call_diagonal",
        "short_call_diagonal",
        "long_put_diagonal",
        "short_put_diagonal",
      ].includes(recipeKey);
      const legPool = isCalendarLeg && legIndex === 1 ? backContracts : contracts;
      const contract = legPool.find(
        (item) =>
          Number(item.strike) === Number(strike)
          && String(item.instrument_type).toUpperCase() === type,
      );
      return contract
        ? {
            exchange,
            tradingsymbol: contract.tradingsymbol,
            instrument_token: contract.instrument_token,
            expiry: contract.expiry,
            strike: Number(contract.strike),
            option_type: type,
            side,
            lots,
            order_type: "LIMIT",
            limit_price: Number(contract.last_price) > 0
              ? Number(contract.last_price)
              : null,
            take_profit: Math.max(1, Number(targetPoints) || 30),
            stop_loss: -Math.max(1, Number(stopLossPoints) || 12),
          }
        : null;
    })
    .filter(Boolean);
}
