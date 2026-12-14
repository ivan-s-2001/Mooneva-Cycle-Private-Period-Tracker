// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildCycleModel, type CycleModelSettings } from '../services/logic/cycleModel';
import type { PeriodRecord } from '../types';

const settings: CycleModelSettings = {
    cycleLength: 28,
    periodLength: 5,
    lutealPhaseLength: 14,
    pmsLength: 3,
    adaptivePrediction: true,
    isOnBirthControl: false,
    predictionsPaused: false,
};
const periods = (...dates: string[]): PeriodRecord[] =>
    dates.map(startDate => ({ id: startDate, startDate, days: 5 }));
const history = periods('2026-01-01', '2026-01-27', '2026-02-24', '2026-03-26');

describe('adaptive period start range', () => {
    it('uses the same recent eligible cycle lengths as the mean forecast', () => {
        const model = buildCycleModel(history, settings, '2026-04-01');
        expect(model.rules.cycleLength).toBe(28);
        expect(model.nextPeriod?.start).toBe('2026-04-23');
        expect(model.nextPeriodStartRange).toEqual({ start: '2026-04-21', end: '2026-04-25', sampleSize: 3 });
    });

    it('does not present a history-based range without enough cycles', () => {
        expect(buildCycleModel(history.slice(1), settings, '2026-04-01').nextPeriodStartRange).toBeNull();
    });

    it('excludes manually ignored cycles', () => {
        const ignored = history.map((p, i) => ({ ...p, ignoreForAverages: i === 1 }));
        expect(buildCycleModel(ignored, settings, '2026-04-01').nextPeriodStartRange).toBeNull();
    });

    it('does not show a natural-cycle range with adaptive prediction disabled, birth control, a pause, stale history, or pregnancy', () => {
        for (const overrides of [
            { adaptivePrediction: false },
            { isOnBirthControl: true },
            { predictionsPaused: true },
        ]) {
            expect(buildCycleModel(history, { ...settings, ...overrides }, '2026-04-01').nextPeriodStartRange).toBeNull();
        }
        expect(buildCycleModel(history, settings, '2026-06-01').nextPeriodStartRange).toBeNull();
        expect(buildCycleModel(history, settings, '2026-04-10', '2026-04-02').nextPeriodStartRange).toBeNull();
    });

    it('handles a zero-width observed range without inventing precision bounds', () => {
        const regular = periods('2026-01-01', '2026-01-29', '2026-02-26', '2026-03-26');
        expect(buildCycleModel(regular, settings, '2026-04-01').nextPeriodStartRange)
            .toEqual({ start: '2026-04-23', end: '2026-04-23', sampleSize: 3 });
    });
});

describe('forecast boundaries', () => {
    it('does not export an inverted PMS interval when PMS duration is zero', () => {
        expect(buildCycleModel(history, { ...settings, pmsLength: 0 }, '2026-04-01').pmsNext).toBeNull();
    });
    it('marks a period late only after the observed start window ends', () => {
        const within = buildCycleModel(history, settings, '2026-04-24').at('2026-04-24');
        expect(within.lateDays).toBe(0);
        expect(within.awaitingStartWithinRange).toBe(true);
        const late = buildCycleModel(history, settings, '2026-04-26');
        expect(late.at('2026-04-26').lateDays).toBe(1);
        expect(late.at('2026-05-21').isForecastPeriod).toBe(false);
    });
    it('shows a possible continuation without marking future days as observed', () => {
        const model = buildCycleModel([{ id: 'p', startDate: '2026-04-01', days: 1, activeDays: [0] }], settings, '2026-04-01');
        expect(model.at('2026-04-02').isForecastPeriod).toBe(true);
        expect(model.at('2026-04-06').isForecastPeriod).toBe(false);
        expect(model.nextPeriod?.start).toBe('2026-04-29');
    });
    it('stops forecasting during a pause', () => {
        const model = buildCycleModel(history, { ...settings, predictionsPaused: true }, '2026-04-01');
        expect(model.nextPeriod).toBeNull();
        expect(model.at('2026-04-23').isForecastPeriod).toBe(false);
    });
});
