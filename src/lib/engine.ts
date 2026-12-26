import { modelById, models, ratesFor, supportsTokens, type Model } from "./catalog";
import type { Line } from "./workload";

export const cacheHit = 0.8;
export const easyShare = 0.25;
export const commitment = 0.2;
export const leverNames = {
  model: "Model switch", routing: "Routing", cache: "Prompt caching",
  batch: "Batch processing", commitment: "Committed capacity",
} as const;
export type Lever = keyof typeof leverNames;
export function orderedLevers(levers: Record<Lever, number>) {
  return (Object.keys(leverNames) as Lever[]).map(key => [key, levers[key]] as const);
}

const qualityFloor = { economy: 1, balanced: 2, frontier: 3 } as const;
export const tierNames = { 1: "Economy", 2: "Balanced", 3: "Frontier" } as const;

export function listCharges(model: Model, line: Pick<Line, "input" | "output" | "requests">) {
  const rates = ratesFor(model, line.input);
  const inputUnit = line.input * rates.input;
  const outputUnit = line.output * rates.output;
  const scale = line.requests / 1_000_000;
  return {
    rates, atList: inputUnit + outputUnit,
    input: inputUnit * scale, output: outputUnit * scale,
    total: (inputUnit + outputUnit) * scale,
  };
}

export function costs(model: Model, line: Line, requests = line.requests) {
  const { rates, atList } = listCharges(model, line);
  const eligiblePrefix = Math.floor(line.input * line.prefix / 100);
  const prefix = rates.cache && eligiblePrefix >= rates.cache.minimum ? eligiblePrefix : 0;
  const readShare = requests > 1 ? Math.min(cacheHit, (requests - 1) / requests) : 0;
  const discount = rates.cache
    ? prefix * (rates.input - (readShare * rates.cache.read + (1 - readShare) * rates.cache.write))
    : 0;
  const cached = atList - Math.max(0, discount);
  const batchUnit = model.batch === "stack" ? cached / 2 : atList / 2;
  const fraction = model.batch ? line.batch / 100 : 0;
  const combined = cached * (1 - fraction) + Math.min(cached, batchUnit) * fraction;
  const scale = requests / 1_000_000;
  return { list: atList * scale, cached: cached * scale, final: combined * scale };
}

export function analyseLine(line: Line) {
  const current = modelById(line.model);
  const baseline = costs(current, line);
  const compatible = models.filter((model) => supportsTokens(model, line.input, line.output));
  const floor = qualityFloor[line.quality];
  const currentMeetsFloor = current.tiers[line.task] >= floor;
  const candidates = compatible.filter((model) => !model.preview && model.tiers[line.task] >= floor);
  const options = candidates.map((model) => ({ model, cost: costs(model, line) }))
    .sort((a, b) => a.cost.final - b.cost.final || b.model.tiers[line.task] - a.model.tiers[line.task] || a.cost.list - b.cost.list);
  const bestOption = options[0];
  const keep = {
    model: current,
    cost: currentMeetsFloor ? baseline : { list: baseline.list, cached: baseline.list, final: baseline.list },
  };
  const direct = bestOption && bestOption.cost.final < keep.cost.final ? bestOption : keep;
  const noSavingsPlan = !currentMeetsFloor && direct === keep;

  // Routing is an alternative to a full switch. Only lower-risk task types get an easy lane.
  const eligibleToRoute = (line.task === "chat" || line.task === "extraction" || line.task === "summary" || line.task === "rag")
    && line.quality !== "frontier" && currentMeetsFloor;
  const easyRequests = Math.floor(line.requests * easyShare);
  const retained = costs(current, line, line.requests - easyRequests);
  const easyOptions = eligibleToRoute && easyRequests > 0 ? compatible.filter((model) =>
    !model.preview && model.id !== current.id && model.size === "small" && model.tiers[line.task] >= 1
      && costs(model, line, easyRequests).list < costs(current, line, easyRequests).list
  ) : [];
  const routing = easyOptions.map((model) => {
    const easy = costs(model, line, easyRequests);
    const total = { list: retained.list + easy.list, cached: retained.cached + easy.cached, final: retained.final + easy.final };
    return { model, total, savings: baseline.list - total.list, share: easyRequests / line.requests };
  }).sort((a, b) => a.total.final - b.total.final)[0];

  const routed = Boolean(routing && routing.total.final < direct.cost.final - 1e-9);
  const chosen = routed && routing ? routing.total : direct.cost;
  const switched = !routed && direct.model.id !== current.id;
  const beforeCommitment = chosen.final;
  const committed = noSavingsPlan ? 0 : beforeCommitment * commitment;
  const levers: Record<Lever, number> = {
    model: switched ? baseline.list - chosen.list : 0,
    routing: routed ? baseline.list - chosen.list : 0,
    cache: chosen.list - chosen.cached,
    batch: chosen.cached - chosen.final,
    commitment: committed,
  };

  return {
    line, current: current.name, currentProvider: current.provider, baseline: baseline.list,
    recommended: noSavingsPlan ? "No qualifying savings plan" : routed && routing ? current.name + " + " + routing.model.name : direct.model.name,
    reason: noSavingsPlan
      ? "The current model falls below your selected quality tier. No qualifying option reduces the current list-price bill before the assumed capacity discount."
      : routed && routing
        ? "Keep the current model for difficult requests and test " + routing.model.name + " on the easy lane."
        : switched
          ? direct.model.name + " meets the estimated " + tierNames[floor].toLowerCase() + " tier for this task and lowers the modeled bill."
          : current.preview
            ? "Your current model is a preview. No cheaper production option meets the modeled constraints. Confirm production availability before relying on this plan."
            : "Keeping the current model gives the lowest modeled bill among the eligible plans compared.",
    options: options.slice(0, 3).map(({ model, cost }) => ({
      id: model.id, name: model.name, provider: model.provider, tier: tierNames[model.tiers[line.task]],
      standard: cost.list, optimized: cost.final, inputRate: ratesFor(model, line.input).input,
      outputRate: ratesFor(model, line.input).output, tradeoff: model.tradeoff,
    })),
    routing: routing ? { name: routing.model.name, monthly: routing.savings, share: routing.share, applied: routed } : null,
    levers, beforeCommitment, optimized: beforeCommitment - committed,
  };
}

export function calculate(lines: Line[]) {
  const details = lines.map(analyseLine);
  const sum = (get: (line: ReturnType<typeof analyseLine>) => number) => details.reduce((total, row) => total + get(row), 0);
  const current = sum((line) => line.baseline);
  const optimized = sum((line) => line.optimized);
  const monthly = Math.max(0, current - optimized);
  const levers = {
    model: sum((line) => line.levers.model), routing: sum((line) => line.levers.routing),
    cache: sum((line) => line.levers.cache), batch: sum((line) => line.levers.batch),
    commitment: sum((line) => line.levers.commitment),
  };
  return { details, current, optimized, monthly, annual: monthly * 12, levers };
}
export type Report = ReturnType<typeof calculate>;
