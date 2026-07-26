"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import eventsData from "@/game-data/events.json";
import { LOCATIONS } from "@/game-data/locations";
import {
  FOCUSES,
  MAX_WEEKS,
  MONEY_TYPES,
  MOVES_PER_WEEK,
  STARTING_TYPE_POINTS,
  WEEK_MISSIONS,
  dominantType,
  typeForAction,
  typeForEvent,
} from "@/game-data/game-rules";
import type {
  Effect,
  FocusId,
  GameChoice,
  GameEvent,
  GamePhase,
  LocationAction,
  Metrics,
  MoneyTypeId,
  MoneyTypePoints,
  ResourceKey,
  ScoreBreakdown,
  WeekReport,
} from "@/lib/game-types";

const events = eventsData as GameEvent[];
const clamp = (value: number, min = 0, max = 10) =>
  Math.max(min, Math.min(max, value));
const clampScore = (value: number) => Math.round(clamp(value, 0, 100));

const initialMetrics: Metrics = {
  billsPaid: 0,
  missedPayments: 0,
  savingsContributions: 0,
  debtPayments: 0,
  emergencyDraws: 0,
  weeksWithFood: 0,
};

type Settlement = {
  openingCash: number;
  income: number;
  fixedCosts: number;
  interest: number;
  emergencyFood: number;
};

export type Feedback = {
  id: number;
  title: string;
  detail: string;
  moneyType: MoneyTypeId;
};

export type GameState = {
  hasStarted: boolean;
  isComplete: boolean;
  phase: GamePhase;
  week: number;
  money: number;
  savings: number;
  debt: number;
  food: number;
  energy: number;
  morale: number;
  skill: number;
  actionsLeft: number;
  pendingIncome: number;
  selectedFocus: FocusId | null;
  focusUsed: boolean;
  activeEventId: string | null;
  completedEventIds: string[];
  history: string[];
  metrics: Metrics;
  typePoints: MoneyTypePoints;
  completedGoals: number;
  lastReport: WeekReport | null;
  settlement: Settlement | null;
  lastFeedback: Feedback | null;
  startGame: () => void;
  chooseFocus: (focus: FocusId) => void;
  performAction: (locationId: string, action: LocationAction) => void;
  endWeek: () => void;
  resolveEvent: (choice: GameChoice) => void;
  continueFromDebrief: () => void;
  resetGame: () => void;
  score: () => ScoreBreakdown;
};

const initialState = {
  hasStarted: false,
  isComplete: false,
  phase: "brief" as GamePhase,
  week: 1,
  money: 410,
  savings: 180,
  debt: 240,
  food: 3,
  energy: 7,
  morale: 6,
  skill: 0,
  actionsLeft: MOVES_PER_WEEK,
  pendingIncome: 0,
  selectedFocus: null,
  focusUsed: false,
  activeEventId: null,
  completedEventIds: [] as string[],
  history: [
    "New lease. Eight Sundays. Make each one add up.",
    "First mission: earn, eat, then face the week.",
  ],
  metrics: initialMetrics,
  typePoints: STARTING_TYPE_POINTS,
  completedGoals: 0,
  lastReport: null,
  settlement: null,
  lastFeedback: null,
};

const resourceValue = (state: GameState, key: ResourceKey) => state[key];

function canAfford(state: GameState, action: LocationAction | GameChoice) {
  if (!action.requirement) return true;
  return (
    resourceValue(state, action.requirement.resource) >=
    action.requirement.minimum
  );
}

function withTypePoint(
  points: MoneyTypePoints,
  moneyType: MoneyTypeId,
  amount: number,
): MoneyTypePoints {
  return { ...points, [moneyType]: points[moneyType] + amount };
}

function applyEffects(
  state: GameState,
  effects: Effect,
): Partial<GameState> & { metrics: Metrics } {
  let money = state.money + (effects.money ?? 0);
  const savings = Math.max(0, state.savings + (effects.savings ?? 0));
  let debt = Math.max(0, state.debt + (effects.debt ?? 0));
  const metrics = {
    ...state.metrics,
    missedPayments:
      state.metrics.missedPayments + (effects.missedPayments ?? 0),
    savingsContributions:
      state.metrics.savingsContributions +
      (effects.savingsContributions ?? 0),
    debtPayments: state.metrics.debtPayments + (effects.debtPayments ?? 0),
    emergencyDraws:
      state.metrics.emergencyDraws + (effects.emergencyDraws ?? 0),
    weeksWithFood:
      state.metrics.weeksWithFood + (effects.weeksWithFood ?? 0),
  };

  if (money < 0) {
    debt += Math.abs(money);
    money = 0;
    metrics.missedPayments += 1;
  }

  return {
    money,
    savings,
    debt,
    food: clamp(state.food + (effects.food ?? 0), 0, 12),
    energy: clamp(state.energy + (effects.energy ?? 0)),
    morale: clamp(state.morale + (effects.morale ?? 0)),
    skill: clamp(state.skill + (effects.skill ?? 0)),
    metrics,
  };
}

function chooseEvent(week: number, completed: string[]) {
  const eligible = events.filter(
    (event) =>
      week >= event.minWeek &&
      (!event.maxWeek || week <= event.maxWeek) &&
      (event.repeatable || !completed.includes(event.id)),
  );
  if (!eligible.length) return events[week % events.length];
  return eligible[(week * 7 + completed.length * 3) % eligible.length];
}

function feedbackDetail(action: LocationAction, incomeBonus: number) {
  if (incomeBonus > 0) return `${action.consequence} · focus bonus +$${incomeBonus}`;
  return action.consequence;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...initialState,

      startGame: () => set({ hasStarted: true, phase: "brief" }),

      chooseFocus: (focusId) => {
        const state = get();
        if (state.phase !== "brief") return;
        const focus = FOCUSES.find((item) => item.id === focusId);
        if (!focus) return;

        let money = state.money;
        let savings = state.savings;
        let energy = state.energy;
        let morale = state.morale;
        let savingsContribution = 0;

        if (focusId === "safety") {
          savingsContribution = Math.min(35, money);
          money -= savingsContribution;
          savings += savingsContribution;
        }
        if (focusId === "capacity") {
          energy = clamp(energy + 1);
          morale = clamp(morale + 1);
        }

        set({
          phase: "actions",
          selectedFocus: focusId,
          money,
          savings,
          energy,
          morale,
          metrics: {
            ...state.metrics,
            savingsContributions:
              state.metrics.savingsContributions + savingsContribution,
          },
          typePoints: withTypePoint(state.typePoints, focus.moneyType, 1),
          history: [
            `Week ${state.week} focus: ${focus.title}.`,
            ...state.history,
          ].slice(0, 7),
          lastFeedback: {
            id: Date.now(),
            title: focus.title,
            detail: focus.benefit,
            moneyType: focus.moneyType,
          },
        });
      },

      performAction: (locationId, action) => {
        const state = get();
        if (
          state.phase !== "actions" ||
          state.actionsLeft < action.actions ||
          state.activeEventId ||
          !canAfford(state, action)
        ) {
          return;
        }

        let pendingIncome = state.pendingIncome;
        let incomeBonus = 0;
        let focusUsed = state.focusUsed;
        if (locationId === "workplace") {
          pendingIncome += action.id === "long-shift" ? 260 : 170;
          if (state.selectedFocus === "income" && !state.focusUsed) {
            incomeBonus = 35;
            pendingIncome += incomeBonus;
            focusUsed = true;
          }
        }

        const next = applyEffects(state, action.effects);
        const moneyType = typeForAction(locationId, action.id);
        set({
          ...next,
          pendingIncome,
          focusUsed,
          actionsLeft: state.actionsLeft - action.actions,
          typePoints: withTypePoint(state.typePoints, moneyType, 2),
          history: [
            `${LOCATIONS.find((location) => location.id === locationId)?.name}: ${action.label}.`,
            ...state.history,
          ].slice(0, 7),
          lastFeedback: {
            id: Date.now(),
            title: action.label,
            detail: feedbackDetail(action, incomeBonus),
            moneyType,
          },
        });
      },

      endWeek: () => {
        const state = get();
        if (state.phase !== "actions" || state.isComplete) return;

        const fixedCosts = 248;
        const interest = Math.ceil(state.debt * 0.015);
        const foodUsed = Math.min(2, state.food);
        const foodShortfall = Math.max(0, 2 - state.food);
        const emergencyFood = foodShortfall * 29;
        const totalOut = fixedCosts + interest + emergencyFood;
        let available = state.money + state.pendingIncome;
        let debt = state.debt + interest;
        let missedPayments = state.metrics.missedPayments;

        if (available >= totalOut) {
          available -= totalOut;
        } else {
          debt += totalOut - available;
          available = 0;
          missedPayments += 1;
        }

        const event = chooseEvent(state.week, state.completedEventIds);
        set({
          phase: "event",
          money: available,
          debt,
          food: Math.max(0, state.food - foodUsed),
          energy: clamp(state.energy + 2 - foodShortfall * 2),
          morale: clamp(state.morale - foodShortfall),
          actionsLeft: 0,
          activeEventId: event.id,
          settlement: {
            openingCash: state.money,
            income: state.pendingIncome,
            fixedCosts,
            interest,
            emergencyFood,
          },
          metrics: {
            ...state.metrics,
            billsPaid: state.metrics.billsPaid + 1,
            missedPayments,
            weeksWithFood:
              state.metrics.weeksWithFood + (foodShortfall === 0 ? 1 : 0),
          },
          history: [
            `Sunday: $${totalOut} out, $${state.pendingIncome} payday.`,
            ...state.history,
          ].slice(0, 7),
        });
      },

      resolveEvent: (choice) => {
        const state = get();
        if (state.phase !== "event" || !state.activeEventId) return;
        const currentEvent = events.find(
          (event) => event.id === state.activeEventId,
        );
        const eventId = currentEvent?.id ?? state.activeEventId;
        const moneyType = typeForEvent(eventId, choice.id);
        const next = applyEffects(state, choice.effects);
        const mission = WEEK_MISSIONS[state.week - 1];
        const missionState = { ...state, ...next };
        const goalMet = mission.check(missionState);

        set({
          ...next,
          phase: "debrief",
          activeEventId: null,
          typePoints: withTypePoint(state.typePoints, moneyType, 2),
          completedGoals: state.completedGoals + (goalMet ? 1 : 0),
          completedEventIds:
            currentEvent && !currentEvent.repeatable
              ? [...state.completedEventIds, currentEvent.id]
              : state.completedEventIds,
          lastReport: {
            week: state.week,
            income: state.settlement?.income ?? 0,
            fixedCosts: state.settlement?.fixedCosts ?? 248,
            interest: state.settlement?.interest ?? 0,
            emergencyFood: state.settlement?.emergencyFood ?? 0,
            openingCash: state.settlement?.openingCash ?? state.money,
            closingCash: next.money ?? state.money,
            goalMet,
            goalTitle: mission.objective,
            eventTitle: currentEvent?.title ?? "Something unexpected",
            choiceLabel: choice.label,
            lessonTitle: mission.concept,
            lesson: mission.lesson,
            moneyType,
          },
          history: [
            `${currentEvent?.title ?? "This week"} — ${choice.label}.`,
            ...state.history,
          ].slice(0, 7),
        });
      },

      continueFromDebrief: () => {
        const state = get();
        if (state.phase !== "debrief") return;
        if (state.week >= MAX_WEEKS) {
          set({ phase: "complete", isComplete: true });
          return;
        }
        set({
          phase: "brief",
          week: state.week + 1,
          actionsLeft: MOVES_PER_WEEK,
          pendingIncome: 0,
          selectedFocus: null,
          focusUsed: false,
          settlement: null,
          lastFeedback: null,
        });
      },

      resetGame: () => set({ ...initialState }),

      score: () => {
        const state = get();
        const budgeting = clampScore(
          42 +
            state.metrics.billsPaid * 5 +
            state.metrics.weeksWithFood * 3 -
            state.metrics.missedPayments * 16,
        );
        const resilience = clampScore(
          28 +
            state.savings / 10 +
            state.energy * 2 +
            state.morale * 2 -
            state.metrics.emergencyDraws * 8,
        );
        const savings = clampScore(
          18 +
            state.savings / 8 +
            state.metrics.savingsContributions / 12,
        );
        const debtManagement = clampScore(
          76 -
            state.debt / 7 +
            state.metrics.debtPayments / 5 -
            state.metrics.missedPayments * 8,
        );
        const planning = clampScore(
          25 +
            state.skill * 10 +
            state.completedGoals * 7 +
            state.metrics.savingsContributions / 18,
        );
        return {
          budgeting,
          resilience,
          savings,
          debtManagement,
          planning,
          total: Math.round(
            budgeting * 0.24 +
              resilience * 0.22 +
              savings * 0.18 +
              debtManagement * 0.2 +
              planning * 0.16,
          ),
        };
      },
    }),
    {
      name: "vector-yflc-save-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) =>
        Object.fromEntries(
          Object.entries(state).filter(([, value]) => typeof value !== "function"),
        ) as GameState,
    },
  ),
);

export const getEventById = (id: string | null) =>
  events.find((event) => event.id === id) ?? null;

export function currentMoneyType(points: MoneyTypePoints) {
  const id = dominantType(points);
  return { id, ...MONEY_TYPES[id] };
}

export { canAfford };
