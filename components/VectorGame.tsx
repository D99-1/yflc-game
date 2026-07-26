"use client";

import { useEffect, useMemo, useState } from "react";
import { GameCanvas } from "@/components/GameCanvas";
import {
  FOCUSES,
  MAX_WEEKS,
  MONEY_TYPES,
  MOVES_PER_WEEK,
  WEEK_MISSIONS,
  dominantType,
  typeForAction,
  typeForEvent,
} from "@/game-data/game-rules";
import { LOCATIONS } from "@/game-data/locations";
import {
  canAfford,
  currentMoneyType,
  getEventById,
  useGameStore,
} from "@/lib/game-store";
import type {
  LocationDefinition,
  MoneyTypeId,
  ScoreBreakdown,
} from "@/lib/game-types";

const money = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  maximumFractionDigits: 0,
});

function meter(value: number) {
  return `${value}/10`;
}

export function VectorGame() {
  const game = useGameStore();
  const [activeLocation, setActiveLocation] =
    useState<LocationDefinition | null>(null);
  const [nearby, setNearby] = useState<{ id: string; name: string } | null>(
    null,
  );
  const [hydrated, setHydrated] = useState(false);
  const [showTypes, setShowTypes] = useState(false);
  const [feedbackVisible, setFeedbackVisible] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const nearHandler = (event: Event) =>
      setNearby((event as CustomEvent).detail);
    const openHandler = (event: Event) => {
      if (useGameStore.getState().phase !== "actions") return;
      const { id } = (event as CustomEvent<{ id: string }>).detail;
      setActiveLocation(
        LOCATIONS.find((location) => location.id === id) ?? null,
      );
    };
    window.addEventListener("vector-nearby", nearHandler);
    window.addEventListener("vector-open-location", openHandler);
    return () => {
      window.removeEventListener("vector-nearby", nearHandler);
      window.removeEventListener("vector-open-location", openHandler);
    };
  }, []);

  useEffect(() => {
    if (!game.lastFeedback) return;
    setFeedbackVisible(true);
    const timer = window.setTimeout(() => setFeedbackVisible(false), 2600);
    return () => window.clearTimeout(timer);
  }, [game.lastFeedback?.id]);

  const activeEvent = getEventById(game.activeEventId);
  const mission = WEEK_MISSIONS[game.week - 1];
  const missionMet = mission?.check(game) ?? false;
  const typeProfile = currentMoneyType(game.typePoints);
  const score = useMemo<ScoreBreakdown>(() => game.score(), [
    game.money,
    game.savings,
    game.debt,
    game.energy,
    game.morale,
    game.skill,
    game.metrics,
    game.completedGoals,
    game.isComplete,
  ]);

  const weeklyOut = 248 + Math.ceil(game.debt * 0.015);
  const forecast = game.money + game.pendingIncome - weeklyOut;
  const currentInstruction =
    game.phase === "brief"
      ? "Choose this week’s strategy"
      : game.phase === "actions" && game.actionsLeft > 0
        ? `Pick ${game.actionsLeft} move${game.actionsLeft === 1 ? "" : "s"} from the town`
        : game.phase === "actions"
          ? "Moves spent — resolve Sunday"
          : game.phase === "event"
            ? "Handle the week’s surprise"
            : game.phase === "debrief"
              ? "Read the weekly receipt"
              : "Run complete";

  const openLocation = (id: string) => {
    if (game.phase !== "actions" || game.actionsLeft === 0) return;
    setActiveLocation(
      LOCATIONS.find((location) => location.id === id) ?? null,
    );
  };
  const openNearby = () => nearby && openLocation(nearby.id);
  const sendMove = (direction: string) =>
    window.dispatchEvent(new CustomEvent("vector-move", { detail: direction }));

  if (!hydrated) {
    return <main className="vector-shell" aria-busy="true" />;
  }

  return (
    <main className="vector-shell">
      <header className="masthead">
        <div className="wordmark">
          <span className="wordmark-mark" aria-hidden="true" />
          <div>
            <h1>VECTOR</h1>
            <p>the eight-week money run</p>
          </div>
        </div>
        <div className="run-progress" aria-label={`Week ${game.week} of ${MAX_WEEKS}`}>
          {Array.from({ length: MAX_WEEKS }, (_, index) => (
            <span
              key={index}
              className={`run-progress__week ${
                index + 1 < game.week
                  ? "run-progress__week--done"
                  : index + 1 === game.week
                    ? "run-progress__week--current"
                    : ""
              }`}
            >
              {index + 1}
            </span>
          ))}
        </div>
        <p className="masthead-meta">
          8 weeks · 2 moves each
          <br />
          one financial pattern
        </p>
      </header>

      <section className="game-grid">
        <div className="game-column">
          <div className="resource-strip" aria-label="Current resources">
            <Resource label="Cash" value={money.format(game.money)} warn={game.money < 120} />
            <Resource label="Savings" value={money.format(game.savings)} />
            <Resource label="Debt" value={money.format(game.debt)} warn={game.debt > 500} />
            <Resource label="Food" value={`${game.food} meals`} warn={game.food < 2} />
            <Resource label="Energy" value={meter(game.energy)} warn={game.energy < 3} />
            <Resource label="Morale" value={meter(game.morale)} warn={game.morale < 3} />
          </div>

          <div className="now-banner">
            <span className="now-banner__label">Do this now</span>
            <strong>{currentInstruction}</strong>
            <span className="now-banner__phase">
              {game.phase === "actions"
                ? `${game.actionsLeft}/${MOVES_PER_WEEK} moves left`
                : game.phase}
            </span>
          </div>

          <div className="game-frame">
            <GameCanvas />
            {nearby && game.phase === "actions" && game.actionsLeft > 0 && (
              <button className="location-prompt" onClick={openNearby}>
                <kbd>E</kbd> Enter {nearby.name}
              </button>
            )}
            {game.phase !== "actions" && (
              <div className="map-paused">
                <span>Town paused</span>
                <strong>{currentInstruction}</strong>
              </div>
            )}
            <div className="mobile-controls" aria-label="Touch controls">
              <div className="d-pad">
                <button onClick={() => sendMove("up")} aria-label="Move up">↑</button>
                <button onClick={() => sendMove("left")} aria-label="Move left">←</button>
                <button onClick={() => sendMove("down")} aria-label="Move down">↓</button>
                <button onClick={() => sendMove("right")} aria-label="Move right">→</button>
              </div>
              <button
                className="interact-mobile"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("vector-interact"))
                }
                aria-label="Interact"
              >
                E
              </button>
            </div>
          </div>

          <nav className="fast-travel" aria-label="Fast travel">
            <span className="fast-travel__label">Fast travel</span>
            {LOCATIONS.map((location) => (
              <button
                key={location.id}
                onClick={() => openLocation(location.id)}
                disabled={game.phase !== "actions" || game.actionsLeft === 0}
                className={
                  mission?.places.includes(location.id)
                    ? "fast-travel__recommended"
                    : ""
                }
              >
                {location.name}
                {mission?.places.includes(location.id) && <i>mission</i>}
              </button>
            ))}
          </nav>
        </div>

        <aside className="ledger">
          <div className="ledger-head">
            <div>
              <span className="eyebrow">Week {game.week} mission</span>
              <h2>{mission.title}</h2>
            </div>
            <span className="save-state">
              <span className="save-dot" />
              saved
            </span>
          </div>

          <section className={`mission-card ${missionMet ? "mission-card--met" : ""}`}>
            <span className="mission-card__chapter">{mission.chapter}</span>
            <p>{mission.objective}</p>
            <div className="mission-card__status">
              {missionMet ? "✓ Objective ready" : "○ Still in progress"}
            </div>
          </section>

          <div className="ledger-section money-flow">
            <div className="ledger-section__head">
              <h3>Sunday money</h3>
              <span>{forecast >= 0 ? "covered" : "short"}</span>
            </div>
            <div className="bill-row"><span>Cash now</span><strong>{money.format(game.money)}</strong></div>
            <div className="income-row"><span>Pay coming</span><strong>+{money.format(game.pendingIncome)}</strong></div>
            <div className="bill-row"><span>Rent + bills + interest</span><strong>−{money.format(weeklyOut)}</strong></div>
            <div className={`forecast-row ${forecast < 0 ? "forecast-row--danger" : ""}`}>
              <span>Forecast</span>
              <strong>{money.format(forecast)}</strong>
            </div>
          </div>

          <button className="type-card" onClick={() => setShowTypes(true)}>
            <span className="eyebrow">Your pattern so far</span>
            <strong style={{ color: typeProfile.colour }}>{typeProfile.name}</strong>
            <p>{typeProfile.short}</p>
            <span className="type-card__link">See all five money types →</span>
          </button>

          <div className="activity-log">
            <h3>Run log</h3>
            <ul>
              {game.history.slice(0, 3).map((item, index) => (
                <li key={`${item}-${index}`}>{item}</li>
              ))}
            </ul>
          </div>

          <button
            className="end-week"
            onClick={game.endWeek}
            disabled={game.phase !== "actions"}
          >
            {game.phase === "actions" && game.actionsLeft > 0
              ? `Resolve early · ${game.actionsLeft} move${game.actionsLeft === 1 ? "" : "s"} unused`
              : game.phase === "actions"
                ? "Resolve Sunday →"
                : currentInstruction}
          </button>
        </aside>
      </section>

      {!game.hasStarted && (
        <div className="overlay">
          <section className="intro-card" aria-modal="true" role="dialog">
            <span className="eyebrow">YFLC presents</span>
            <div className="intro-title">VECTOR</div>
            <p className="intro-deck">
              Eight weeks. Two moves each. Keep the rent paid, absorb the
              surprises, and discover how you naturally use money.
            </p>
            <div className="intro-rules">
              <div className="intro-rule">
                <strong>1 · Pick a focus</strong>
                Choose what matters this week: safety, income, or capacity.
              </div>
              <div className="intro-rule">
                <strong>2 · Make two moves</strong>
                Fast-travel to work, shop, bank, study, rest, or see friends.
              </div>
              <div className="intro-rule">
                <strong>3 · Face Sunday</strong>
                Pay the week, handle a surprise, then read what your choice taught.
              </div>
            </div>
            <div className="intro-goal">
              <span>Win condition</span>
              Finish with options—not necessarily the most cash.
            </div>
            <button className="pixel-button" onClick={game.startGame}>
              Start the 10-minute run →
            </button>
          </section>
        </div>
      )}

      {game.hasStarted && game.phase === "brief" && (
        <div className="overlay">
          <section className="modal-card week-brief" aria-modal="true" role="dialog">
            <div className="event-seal">Week {game.week} of {MAX_WEEKS} · {mission.chapter}</div>
            <p className="modal-kicker">Your mission</p>
            <h2>{mission.title}</h2>
            <p className="modal-copy">{mission.brief}</p>
            <div className="assignment">
              <span>Assignment</span>
              <strong>{mission.objective}</strong>
              <small>
                Suggested: {mission.places.map((id) => LOCATIONS.find((item) => item.id === id)?.name).join(" + ")}
              </small>
            </div>
            <p className="focus-prompt">Choose your strategy for this week</p>
            <div className="focus-grid">
              {FOCUSES.map((focus, index) => (
                <button
                  key={focus.id}
                  className="focus-card"
                  onClick={() => game.chooseFocus(focus.id)}
                  data-key={String.fromCharCode(65 + index)}
                >
                  <span className="focus-card__key">{String.fromCharCode(65 + index)}</span>
                  <TypeChip type={focus.moneyType} />
                  <strong>{focus.title}</strong>
                  <p>{focus.body}</p>
                  <small>{focus.benefit}</small>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeLocation && game.phase === "actions" && (
        <div className="overlay" onMouseDown={() => setActiveLocation(null)}>
          <section
            className="modal-card location-modal"
            aria-modal="true"
            role="dialog"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setActiveLocation(null)}
              aria-label="Close"
            >
              ×
            </button>
            <p className="modal-kicker">{activeLocation.kicker}</p>
            <h2>{activeLocation.name}</h2>
            <p className="modal-copy">{activeLocation.description}</p>
            <div className="choice-list">
              {activeLocation.actions.map((action, index) => {
                const available =
                  game.actionsLeft >= action.actions && canAfford(game, action);
                const moneyType = typeForAction(activeLocation.id, action.id);
                return (
                  <button
                    key={action.id}
                    className="choice-button"
                    data-key={String.fromCharCode(65 + index)}
                    disabled={!available}
                    onClick={() => {
                      game.performAction(activeLocation.id, action);
                      setActiveLocation(null);
                    }}
                  >
                    <TypeChip type={moneyType} />
                    <strong>{action.label}</strong>
                    <span>
                      {action.consequence}
                      {!available && " · unavailable"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {activeEvent && game.phase === "event" && (
        <div className="overlay">
          <section className="modal-card event-card" aria-modal="true" role="dialog">
            <div className="event-seal">Sunday surprise · choose one</div>
            <p className="modal-kicker">{activeEvent.category}</p>
            <h2>{activeEvent.title}</h2>
            <p className="modal-copy">{activeEvent.body}</p>
            <div className="choice-list">
              {activeEvent.choices.map((choice, index) => {
                const moneyType = typeForEvent(activeEvent.id, choice.id);
                return (
                  <button
                    key={choice.id}
                    className="choice-button"
                    data-key={String.fromCharCode(65 + index)}
                    onClick={() => game.resolveEvent(choice)}
                  >
                    <TypeChip type={moneyType} />
                    <strong>{choice.label}</strong>
                    <span>{choice.consequence}</span>
                  </button>
                );
              })}
            </div>
            <p className="no-perfect">No perfect answer. Pick the cost you can live with.</p>
          </section>
        </div>
      )}

      {game.phase === "debrief" && game.lastReport && (
        <div className="overlay">
          <section className="modal-card debrief-card" aria-modal="true" role="dialog">
            <div className="receipt-head">
              <div>
                <span className="eyebrow">Week {game.lastReport.week} receipt</span>
                <h2>What just happened</h2>
              </div>
              <div className={`goal-stamp ${game.lastReport.goalMet ? "goal-stamp--met" : ""}`}>
                {game.lastReport.goalMet ? "mission met" : "not this time"}
              </div>
            </div>
            <div className="receipt">
              <div><span>Opening cash</span><strong>{money.format(game.lastReport.openingCash)}</strong></div>
              <div className="receipt__in"><span>Payday</span><strong>+{money.format(game.lastReport.income)}</strong></div>
              <div><span>Rent + bills</span><strong>−{money.format(game.lastReport.fixedCosts)}</strong></div>
              <div><span>Debt interest</span><strong>−{money.format(game.lastReport.interest)}</strong></div>
              {game.lastReport.emergencyFood > 0 && (
                <div><span>Emergency food</span><strong>−{money.format(game.lastReport.emergencyFood)}</strong></div>
              )}
              <div className="receipt__total"><span>Cash after surprise</span><strong>{money.format(game.lastReport.closingCash)}</strong></div>
            </div>
            <div className="choice-recap">
              <TypeChip type={game.lastReport.moneyType} />
              <p>
                You chose <strong>{game.lastReport.choiceLabel}</strong>.
                That leaned {MONEY_TYPES[game.lastReport.moneyType].name}.
              </p>
            </div>
            <div className="lesson-card">
              <span>Money concept unlocked</span>
              <h3>{game.lastReport.lessonTitle}</h3>
              <p>{game.lastReport.lesson}</p>
            </div>
            <button className="pixel-button debrief-next" onClick={game.continueFromDebrief}>
              {game.week >= MAX_WEEKS ? "Reveal my financial type →" : `Continue to week ${game.week + 1} →`}
            </button>
          </section>
        </div>
      )}

      {game.phase === "complete" && (
        <div className="overlay">
          <section className="score-card final-card" aria-modal="true" role="dialog">
            <span className="eyebrow">Run complete · {game.completedGoals}/{MAX_WEEKS} missions</span>
            <h2>Your financial type is</h2>
            <div className="final-type" style={{ color: typeProfile.colour }}>
              {typeProfile.name}
            </div>
            <p className="final-type__verb">You tend to {typeProfile.verb}.</p>
            <p className="modal-copy">{typeProfile.description}</p>
            <div className="type-watchout">
              <span>Useful watch-out</span>
              {typeProfile.watchout}
            </div>
            <div className="final-scoreline">
              <div>
                <strong>{score.total}</strong>
                <span>stability</span>
              </div>
              <div>
                <strong>{money.format(game.savings)}</strong>
                <span>savings</span>
              </div>
              <div>
                <strong>{money.format(game.debt)}</strong>
                <span>debt</span>
              </div>
            </div>
            <div className="score-bars compact-score-bars">
              {(
                [
                  ["Budgeting", score.budgeting],
                  ["Resilience", score.resilience],
                  ["Savings", score.savings],
                  ["Debt", score.debtManagement],
                  ["Planning", score.planning],
                ] as const
              ).map(([label, value]) => (
                <div className="score-row" key={label}>
                  <span>{label}</span>
                  <div className="score-track">
                    <div className="score-fill" style={{ width: `${value}%` }} />
                  </div>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
            <p className="type-not-grade">
              A financial type is a tendency, not a grade. Strong players learn when to borrow from the other four.
            </p>
            <div className="score-actions">
              <button className="pixel-button" onClick={game.resetGame}>
                Try a different pattern
              </button>
              <button className="text-button" onClick={() => setShowTypes(true)}>
                Compare all types
              </button>
            </div>
          </section>
        </div>
      )}

      {showTypes && (
        <div className="overlay overlay--top" onMouseDown={() => setShowTypes(false)}>
          <section
            className="modal-card types-modal"
            aria-modal="true"
            role="dialog"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setShowTypes(false)} aria-label="Close">×</button>
            <p className="modal-kicker">Five patterns · no hierarchy</p>
            <h2>How do you use money?</h2>
            <p className="modal-copy">
              Your type is the pattern behind your choices. Financial stability usually needs all five at different moments.
            </p>
            <div className="types-grid">
              {(Object.keys(MONEY_TYPES) as MoneyTypeId[]).map((id) => {
                const type = MONEY_TYPES[id];
                const active = dominantType(game.typePoints) === id;
                return (
                  <article className={`type-explainer ${active ? "type-explainer--active" : ""}`} key={id}>
                    <span className="type-explainer__swatch" style={{ background: type.colour }} />
                    <div>
                      <strong>{type.name}</strong>
                      <p>{type.description}</p>
                      <small>Watch-out: {type.watchout}</small>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {game.lastFeedback && feedbackVisible && (
        <div className="feedback-toast" role="status" aria-live="polite">
          <TypeChip type={game.lastFeedback.moneyType} />
          <div>
            <strong>{game.lastFeedback.title}</strong>
            <span>{game.lastFeedback.detail}</span>
          </div>
        </div>
      )}
    </main>
  );
}

function TypeChip({ type }: { type: MoneyTypeId }) {
  const profile = MONEY_TYPES[type];
  return (
    <span
      className="type-chip"
      style={{ "--type-colour": profile.colour } as React.CSSProperties}
    >
      {profile.name}
    </span>
  );
}

function Resource({
  label,
  value,
  warn = false,
}: {
  label: string;
  value: string;
  warn?: boolean;
}) {
  return (
    <div className={`resource-chip ${warn ? "resource-chip--warn" : ""}`}>
      <span className="resource-chip__label">{label}</span>
      <span className="resource-chip__value">{value}</span>
    </div>
  );
}
