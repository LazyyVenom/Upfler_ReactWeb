import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTimerStore } from "./timerStore";
import { useFocusSessionsStore } from "./focusSessionsStore";
import type { FocusSessionCreate, FocusSessionResponse } from "../types/focus";

const T0 = new Date("2026-12-12T10:00:00.000Z").getTime();

function response(input: FocusSessionCreate): FocusSessionResponse {
  return {
    id: "session-1",
    kind: input.kind,
    mode: input.mode ?? "FOCUS",
    template_id: input.template_id ?? null,
    planned_seconds: input.planned_seconds ?? null,
    duration_seconds: input.duration_seconds,
    started_at: input.started_at,
    ended_at: input.ended_at,
    completed: input.completed ?? true,
    habit_log_id: null,
    logged_value: null,
    client_session_id: input.client_session_id,
    rewards: null,
  };
}

const recordSession = vi.fn((input: FocusSessionCreate) => Promise.resolve(response(input)));

function advance(ms: number) {
  vi.advanceTimersByTime(ms);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
  recordSession.mockClear();
  useFocusSessionsStore.setState({ settings: null, recordSession });
  useTimerStore.getState().clearTimer();
});

afterEach(() => {
  useTimerStore.getState().clearTimer();
  vi.useRealTimers();
});

describe("timerStore.endSession", () => {
  it("records the focused minutes as a partial session after pausing", async () => {
    const timer = useTimerStore.getState();
    timer.start();
    const { clientSessionId, sessionStartedAt } = useTimerStore.getState();
    advance(7 * 60 * 1000);
    useTimerStore.getState().pause();
    const pausedAt = Date.now();
    advance(3 * 60 * 1000);

    await useTimerStore.getState().endSession();

    expect(recordSession).toHaveBeenCalledTimes(1);
    expect(recordSession.mock.calls[0][0]).toEqual({
      kind: "TIMER",
      mode: "FOCUS",
      template_id: null,
      planned_seconds: 25 * 60,
      duration_seconds: 7 * 60,
      started_at: sessionStartedAt,
      ended_at: new Date(pausedAt).toISOString(),
      completed: false,
      log_to_habit: false,
      client_session_id: clientSessionId,
    });
  });

  it("resets to idle without counting a completed pomodoro", async () => {
    useTimerStore.getState().start();
    advance(5 * 60 * 1000);
    useTimerStore.getState().pause();

    await useTimerStore.getState().endSession();

    const state = useTimerStore.getState();
    expect(state).toMatchObject({
      mode: "FOCUS",
      isRunning: false,
      targetEndTime: null,
      pausedAt: null,
      sessionStartedAt: null,
      clientSessionId: null,
      timeLeftSeconds: 25 * 60,
      sessionsCompleted: 0,
      lastCompletedAt: null,
    });
  });

  it("uses the live remaining time when ended while running", async () => {
    useTimerStore.getState().start();
    advance(90 * 1000);

    await useTimerStore.getState().endSession();

    const payload = recordSession.mock.calls[0][0];
    expect(payload.duration_seconds).toBe(90);
    expect(payload.ended_at).toBe(new Date(T0 + 90 * 1000).toISOString());
    expect(payload.completed).toBe(false);
  });

  it("logs to the attached habit when auto-log is on", async () => {
    useTimerStore.setState({ selectedHabitId: "habit-1", autoLogOnComplete: true });
    useTimerStore.getState().start();
    advance(12 * 60 * 1000);
    useTimerStore.getState().pause();

    await useTimerStore.getState().endSession();

    expect(recordSession.mock.calls[0][0]).toMatchObject({
      template_id: "habit-1",
      log_to_habit: true,
      duration_seconds: 12 * 60,
    });
  });

  it("does not save sessions shorter than the minimum", async () => {
    useTimerStore.getState().start();
    advance(5 * 1000);
    useTimerStore.getState().pause();

    await useTimerStore.getState().endSession();

    expect(recordSession).not.toHaveBeenCalled();
    expect(useTimerStore.getState().sessionStartedAt).toBeNull();
  });

  it("ignores sessions that never started and break timers", async () => {
    await useTimerStore.getState().endSession();
    useTimerStore.setState({ mode: "SHORT_BREAK", sessionStartedAt: new Date(T0).toISOString() });
    await useTimerStore.getState().endSession();

    expect(recordSession).not.toHaveBeenCalled();
    expect(useTimerStore.getState().mode).toBe("SHORT_BREAK");
  });
});

describe("timerStore completion", () => {
  it("marks a finished focus session as complete until the next start", () => {
    useTimerStore.setState({ durationMinutes: 1, timeLeftSeconds: 60 });
    useTimerStore.getState().start();
    advance(61 * 1000);

    const done = useTimerStore.getState();
    expect(done.lastCompletedAt).not.toBeNull();
    expect(done.mode).toBe("SHORT_BREAK");
    expect(recordSession.mock.calls[0][0]).toMatchObject({ completed: true, duration_seconds: 60 });

    done.start();
    expect(useTimerStore.getState().lastCompletedAt).toBeNull();
  });

  it("stamps pausedAt on pause and clears it on resume", () => {
    useTimerStore.getState().start();
    advance(30 * 1000);
    useTimerStore.getState().pause();
    expect(useTimerStore.getState().pausedAt).toBe(T0 + 30 * 1000);

    useTimerStore.getState().start();
    expect(useTimerStore.getState().pausedAt).toBeNull();
  });
});
