import type {
  FocusId,
  MoneyTypeId,
  MoneyTypePoints,
  ResourceKey,
} from "@/lib/game-types";

export const MAX_WEEKS = 8;
export const MOVES_PER_WEEK = 2;

export const MONEY_TYPES: Record<
  MoneyTypeId,
  {
    name: string;
    verb: string;
    short: string;
    description: string;
    watchout: string;
    colour: string;
  }
> = {
  planner: {
    name: "Planner",
    verb: "maps it",
    short: "You like giving money a job before life gives it one.",
    description:
      "Planners reduce uncertainty with budgets, meal plans, and deliberate debt repayments.",
    watchout: "A perfect plan can become brittle when real life changes.",
    colour: "#3c6e80",
  },
  protector: {
    name: "Protector",
    verb: "guards it",
    short: "You value buffers, low risk, and knowing the floor is covered.",
    description:
      "Protectors preserve savings and prefer choices that make the next surprise less dangerous.",
    watchout: "Too much caution can mean missing useful investments or joy now.",
    colour: "#5f7f56",
  },
  builder: {
    name: "Builder",
    verb: "grows it",
    short: "You will spend energy or money now to create more options later.",
    description:
      "Builders prioritise work, skills, equipment, and future earning capacity.",
    watchout: "Growth can cost health, time, and relationships if it never stops.",
    colour: "#c55b3c",
  },
  balancer: {
    name: "Balancer",
    verb: "lives it",
    short: "You treat wellbeing and relationships as part of the financial plan.",
    description:
      "Balancers spend to protect energy, connection, and a life they can sustain.",
    watchout: "Small comforts can quietly crowd out longer-term goals.",
    colour: "#a65b7a",
  },
  improviser: {
    name: "Improviser",
    verb: "adapts it",
    short: "You stay flexible and solve the problem that is directly in front of you.",
    description:
      "Improvisers use liquidity, borrowing, and creative workarounds to keep moving.",
    watchout: "Short-term flexibility can become expensive when costs stack up.",
    colour: "#d0933c",
  },
};

export const FOCUSES: Array<{
  id: FocusId;
  title: string;
  body: string;
  benefit: string;
  moneyType: MoneyTypeId;
}> = [
  {
    id: "safety",
    title: "Protect the floor",
    body: "Start by separating a little money from everyday spending.",
    benefit: "$35 moves to savings",
    moneyType: "protector",
  },
  {
    id: "income",
    title: "Push the income",
    body: "Trade more capacity for a better payday this week.",
    benefit: "Next work shift pays +$35",
    moneyType: "builder",
  },
  {
    id: "capacity",
    title: "Keep some fuel",
    body: "A plan only works if you still have energy to follow it.",
    benefit: "Energy +1 · morale +1",
    moneyType: "balancer",
  },
];

export type MissionState = {
  money: number;
  savings: number;
  debt: number;
  food: number;
  energy: number;
  morale: number;
  skill: number;
  pendingIncome: number;
  metrics: {
    missedPayments: number;
    savingsContributions: number;
    debtPayments: number;
  };
};

export type WeekMission = {
  week: number;
  chapter: string;
  title: string;
  brief: string;
  objective: string;
  concept: string;
  lesson: string;
  places: string[];
  check: (state: MissionState) => boolean;
};

export const WEEK_MISSIONS: WeekMission[] = [
  {
    week: 1,
    chapter: "Cash flow",
    title: "Make Sunday add up",
    brief: "Rent does not care that payday felt big. Cover the week before it covers you.",
    objective: "Roster at least $155 and keep 2 meals",
    concept: "Cash flow",
    lesson:
      "Cash flow is timing: money arriving before obligations leave. A positive balance can still fail if it arrives too late.",
    places: ["workplace", "supermarket"],
    check: (state) => state.pendingIncome >= 155 && state.food >= 2,
  },
  {
    week: 2,
    chapter: "Emergency funds",
    title: "Build a shock absorber",
    brief: "A buffer turns a surprise from a crisis into an annoying expense.",
    objective: "Reach $280 in savings",
    concept: "Emergency buffer",
    lesson:
      "An emergency fund is not about earning the highest return. It buys time and keeps a setback away from high-cost debt.",
    places: ["bank", "workplace"],
    check: (state) => state.savings >= 280,
  },
  {
    week: 3,
    chapter: "Debt",
    title: "Shrink tomorrow’s bill",
    brief: "Debt can solve today, but interest keeps charging for the favour.",
    objective: "Pay at least $80 toward debt",
    concept: "Cost of credit",
    lesson:
      "Debt moves spending across time. Interest is the price of that flexibility, so faster repayment reduces future fixed costs.",
    places: ["bank", "workplace"],
    check: (state) => state.metrics.debtPayments >= 80,
  },
  {
    week: 4,
    chapter: "Opportunity cost",
    title: "Protect your capacity",
    brief: "Every shift, class, and night out spends more than cash.",
    objective: "Finish with energy and morale at 4+",
    concept: "Opportunity cost",
    lesson:
      "Opportunity cost is what your choice prevents you doing next. Time and energy are part of the budget too.",
    places: ["apartment", "cafe"],
    check: (state) => state.energy >= 4 && state.morale >= 4,
  },
  {
    week: 5,
    chapter: "Human capital",
    title: "Buy future options",
    brief: "The return on learning is uncertain, but so is casual work.",
    objective: "Reach skill level 2",
    concept: "Human capital",
    lesson:
      "Skills are an asset: they can improve future income and flexibility, but they require time, energy, and money upfront.",
    places: ["university", "workplace"],
    check: (state) => state.skill >= 2,
  },
  {
    week: 6,
    chapter: "Needs and wants",
    title: "Fund a life you can repeat",
    brief: "A joyless budget rarely survives contact with a real person.",
    objective: "Keep 3 meals and morale at 5+",
    concept: "Sustainable spending",
    lesson:
      "A strong budget funds needs, goals, and some enjoyment. Sustainability matters more than one perfect low-spend week.",
    places: ["supermarket", "cafe"],
    check: (state) => state.food >= 3 && state.morale >= 5,
  },
  {
    week: 7,
    chapter: "Risk",
    title: "Get ready for the unknown",
    brief: "You cannot predict the surprise. You can decide how exposed it finds you.",
    objective: "Hold $400 savings or less than $100 debt",
    concept: "Financial resilience",
    lesson:
      "Resilience comes from options: accessible savings, manageable debt, income capacity, and people you can lean on.",
    places: ["bank", "university"],
    check: (state) => state.savings >= 400 || state.debt < 100,
  },
  {
    week: 8,
    chapter: "Trade-offs",
    title: "Finish with options",
    brief: "There is no single winning number. Leave future-you room to move.",
    objective: "Cash + savings must exceed debt by $350",
    concept: "Financial stability",
    lesson:
      "Stability is not maximum wealth. It is the ability to meet commitments, absorb change, and keep pursuing a life you value.",
    places: ["bank", "apartment"],
    check: (state) => state.money + state.savings - state.debt >= 350,
  },
];

export const ACTION_TYPES: Record<string, MoneyTypeId> = {
  "apartment:rest": "balancer",
  "apartment:plan": "planner",
  "supermarket:essentials": "planner",
  "supermarket:budget": "protector",
  "supermarket:convenience": "balancer",
  "bank:save": "protector",
  "bank:repay": "planner",
  "bank:withdraw": "improviser",
  "workplace:short-shift": "builder",
  "workplace:long-shift": "builder",
  "shopping:shoes": "builder",
  "shopping:browse": "balancer",
  "university:workshop": "builder",
  "university:library": "builder",
  "cafe:coffee": "balancer",
  "cafe:walk": "balancer",
};

export const EVENT_TYPES: Record<string, MoneyTypeId> = {
  "laptop-fan:repair": "planner",
  "laptop-fan:borrow": "improviser",
  "laptop-fan:pay-later": "builder",
  "birthday:buffer": "protector",
  "birthday:split": "balancer",
  "birthday:spend": "balancer",
  "shift-cover:cover": "builder",
  "shift-cover:farewell": "balancer",
  "shift-cover:quiet": "protector",
  "rent-rise:stay": "protector",
  "rent-rise:move": "planner",
  "rent-rise:negotiate": "improviser",
  "interest-rise:repay": "planner",
  "interest-rise:buffer": "protector",
  "interest-rise:course": "builder",
  "dental:dentist": "planner",
  "dental:savings": "protector",
  "dental:delay": "improviser",
  "phone:repair": "improviser",
  "phone:contract": "builder",
  "phone:used": "protector",
  "refund:cash": "improviser",
  "refund:save": "protector",
  "refund:debt": "planner",
  "festival:ticket": "balancer",
  "festival:skip": "protector",
  "festival:volunteer": "improviser",
  "extra-hours:apply": "builder",
  "extra-hours:study": "builder",
  "extra-hours:hold": "balancer",
  "power-bill:pay": "planner",
  "power-bill:plan": "improviser",
  "power-bill:cut": "protector",
};

export const STARTING_TYPE_POINTS: MoneyTypePoints = {
  planner: 0,
  protector: 0,
  builder: 0,
  balancer: 0,
  improviser: 0,
};

export function dominantType(points: MoneyTypePoints): MoneyTypeId {
  return (Object.entries(points) as Array<[MoneyTypeId, number]>).reduce(
    (best, current) => (current[1] > best[1] ? current : best),
    ["planner", -1],
  )[0];
}

export function typeForAction(
  locationId: string,
  actionId: string,
): MoneyTypeId {
  return ACTION_TYPES[`${locationId}:${actionId}`] ?? "improviser";
}

export function typeForEvent(eventId: string, choiceId: string): MoneyTypeId {
  return EVENT_TYPES[`${eventId}:${choiceId}`] ?? "improviser";
}

export const RESOURCE_LABELS: Record<ResourceKey, string> = {
  money: "cash",
  savings: "savings",
  debt: "debt",
  food: "food",
  energy: "energy",
  morale: "morale",
  skill: "skill",
};
