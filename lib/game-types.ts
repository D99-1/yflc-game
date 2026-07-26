export type ResourceKey =
  | "money"
  | "savings"
  | "debt"
  | "food"
  | "energy"
  | "morale"
  | "skill";

export type MoneyTypeId =
  | "planner"
  | "protector"
  | "builder"
  | "balancer"
  | "improviser";

export type MoneyTypePoints = Record<MoneyTypeId, number>;

export type GamePhase =
  | "brief"
  | "actions"
  | "event"
  | "debrief"
  | "complete";

export type FocusId = "safety" | "income" | "capacity";

export type Effect = Partial<Record<ResourceKey, number>> & {
  missedPayments?: number;
  savingsContributions?: number;
  debtPayments?: number;
  emergencyDraws?: number;
  weeksWithFood?: number;
};

export type Requirement = {
  resource: ResourceKey;
  minimum: number;
};

export type GameChoice = {
  id: string;
  label: string;
  consequence: string;
  effects: Effect;
  requirement?: Requirement;
  moneyType?: MoneyTypeId;
};

export type GameEvent = {
  id: string;
  category: string;
  title: string;
  body: string;
  minWeek: number;
  maxWeek?: number;
  repeatable?: boolean;
  choices: GameChoice[];
};

export type LocationAction = GameChoice & {
  actions: number;
};

export type LocationDefinition = {
  id: string;
  name: string;
  kicker: string;
  description: string;
  actions: LocationAction[];
};

export type Metrics = {
  billsPaid: number;
  missedPayments: number;
  savingsContributions: number;
  debtPayments: number;
  emergencyDraws: number;
  weeksWithFood: number;
};

export type ScoreBreakdown = {
  budgeting: number;
  resilience: number;
  savings: number;
  debtManagement: number;
  planning: number;
  total: number;
};

export type WeekReport = {
  week: number;
  income: number;
  fixedCosts: number;
  interest: number;
  emergencyFood: number;
  openingCash: number;
  closingCash: number;
  goalMet: boolean;
  goalTitle: string;
  eventTitle: string;
  choiceLabel: string;
  lessonTitle: string;
  lesson: string;
  moneyType: MoneyTypeId;
};
