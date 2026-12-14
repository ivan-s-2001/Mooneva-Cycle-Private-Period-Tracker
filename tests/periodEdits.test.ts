// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createConfirmedPeriod, removeConfirmedDay } from '../services/logic/periodEdits';
const id = () => 'p';
describe('confirmed period days', () => {
    it('never stores future dates as confirmed', () => {
        expect(createConfirmedPeriod('2026-04-01', 5, false, '2026-04-01', id)?.activeDays).toEqual([0]);
        expect(createConfirmedPeriod('2026-04-02', 1, false, '2026-04-01', id)).toBeNull();
    });
    it('retains explicit historical duration', () => {
        expect(createConfirmedPeriod('2026-03-30', 3, true, '2026-04-01', id)).toMatchObject({days: 3, activeDays: [0,1,2], isWithdrawalBleed: true});
    });
    it('rejects invalid date and duration', () => {
        expect(createConfirmedPeriod('2026-02-30', 1, false, '2026-04-01', id)).toBeNull();
        expect(createConfirmedPeriod('2026-04-01', NaN, false, '2026-04-01', id)).toBeNull();
    });
    it('removes first day without destroying the rest', () => {
        const period = createConfirmedPeriod('2026-03-28', 5, true, '2026-04-01', id)!;
        expect(removeConfirmedDay(period, '2026-03-28')).toEqual([{...period, startDate:'2026-03-29', days:4, activeDays:[0,1,2,3]}]);
    });
    it('preserves a middle gap and removes the last remaining day', () => {
        const period = createConfirmedPeriod('2026-03-30', 3, false, '2026-04-01', id)!;
        expect(removeConfirmedDay(period, '2026-03-31')[0].activeDays).toEqual([0,2]);
        expect(removeConfirmedDay({...period, days:1, activeDays:[0]}, '2026-03-30')).toEqual([]);
    });
});
