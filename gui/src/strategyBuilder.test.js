import test from "node:test";
import assert from "node:assert/strict";

import {
  buildPresetLegs,
  findNearestStrikeIndex,
  STRATEGY_PRESETS,
} from "./strategyBuilder.js";

test("finds the ATM strike for each underlying's own spot price", () => {
  assert.equal(findNearestStrikeIndex([24500, 24550, 24600, 24650], 24552), 1);
  assert.equal(findNearestStrikeIndex([22000, 22100, 22200, 22300], 22220), 2);
});

test("returns a safe index for missing or invalid strike data", () => {
  assert.equal(findNearestStrikeIndex([], 24500), -1);
  assert.equal(findNearestStrikeIndex([24500, 24550], 0), 0);
});

test("builds preset legs from the live contract list for each underlying", () => {
  const contracts = [
    { tradingsymbol: "NIFTY24500CE", instrument_token: 1, expiry: "2026-12-24", strike: 24500, instrument_type: "CE", last_price: 120 },
    { tradingsymbol: "NIFTY24550CE", instrument_token: 2, expiry: "2026-12-24", strike: 24550, instrument_type: "CE", last_price: 95 },
    { tradingsymbol: "NIFTY24600CE", instrument_token: 3, expiry: "2026-12-24", strike: 24600, instrument_type: "CE", last_price: 75 },
  ];
  const legs = buildPresetLegs({
    preset: "Bull Call Spread",
    strikes: [24500, 24550, 24600],
    spot: 24540,
    contracts,
    exchange: "NFO",
    targetPoints: 30,
    stopLossPoints: 12,
  });

  assert.deepEqual(
    legs.map((leg) => [leg.tradingsymbol, leg.side]),
    [["NIFTY24550CE", "BUY"], ["NIFTY24600CE", "SELL"]],
  );
  assert.ok(legs.every((leg) => leg.order_type === "LIMIT"));
  assert.ok(legs.every((leg) => leg.limit_price > 0));
});

test("all built-in strategies have a runnable leg recipe", () => {
  const strikes = [24400, 24450, 24500, 24550, 24600, 24650, 24700];
  const contracts = strikes.flatMap((strike, index) => [
    {
      tradingsymbol: `NIFTY${strike}CE`,
      instrument_token: 100 + index,
      expiry: "2026-12-24",
      strike,
      instrument_type: "CE",
    },
    {
      tradingsymbol: `NIFTY${strike}PE`,
      instrument_token: 200 + index,
      expiry: "2026-12-24",
      strike,
      instrument_type: "PE",
    },
  ]);
  const backContracts = strikes.flatMap((strike, index) => [
    {
      tradingsymbol: `NIFTYJAN${strike}CE`,
      instrument_token: 300 + index,
      expiry: "2027-01-28",
      strike,
      instrument_type: "CE",
    },
    {
      tradingsymbol: `NIFTYJAN${strike}PE`,
      instrument_token: 400 + index,
      expiry: "2027-01-28",
      strike,
      instrument_type: "PE",
    },
  ]);

  assert.equal(STRATEGY_PRESETS.length, 40);
  for (const preset of STRATEGY_PRESETS) {
    const legs = buildPresetLegs({
      preset: preset.key,
      strikes,
      spot: 24550,
      contracts,
      backContracts,
      exchange: "NFO",
      targetPoints: 30,
      stopLossPoints: 12,
    });
    assert.ok(legs.length > 0, `${preset.key} should build at least one leg`);
  }
});
