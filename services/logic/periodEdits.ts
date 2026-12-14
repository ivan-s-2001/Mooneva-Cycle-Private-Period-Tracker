import type { PeriodRecord } from '../../types';
import { addDays, diffInDays, parseStrictLocalDate } from '../../utils/dateUtils';
import { MAX_PERIOD_DAYS, MIN_GAP_DAYS } from './cycle';

/** Create only explicitly reported days; a usual duration is not an observation. */
export function createConfirmedPeriod(
    start: string, days: number, withdrawal: boolean, today: string,
    makeId: () => string = () => crypto.randomUUID(),
): PeriodRecord | null {
    if (!parseStrictLocalDate(start) || !parseStrictLocalDate(today) || start > today || !Number.isFinite(days) || days < 1) return null;
    const count = Math.min(Math.floor(days), MAX_PERIOD_DAYS, diffInDays(today, start) + 1);
    return { id: makeId(), startDate: start, days: count, activeDays: Array.from({ length: count }, (_, i) => i),
        isWithdrawalBleed: withdrawal, ignoreForAverages: false };
}

/** Remove one observed date, preserving all other dates and their period metadata. */
export function removeConfirmedDay(
    period: PeriodRecord, date: string, makeId: () => string = () => crypto.randomUUID(),
): PeriodRecord[] {
    const index = diffInDays(date, period.startDate);
    const original = period.activeDays ?? Array.from({ length: period.days }, (_, i) => i);
    if (!original.includes(index)) return [period];
    const remaining = [...new Set(original)].filter(d => d !== index).sort((a, b) => a - b);
    const groups: number[][] = [];
    for (const day of remaining) {
        const group = groups.at(-1);
        if (!group || day - group[group.length - 1] > MIN_GAP_DAYS + 1) groups.push([day]);
        else group.push(day);
    }
    return groups.map((group, i) => ({
        ...period,
        id: i === 0 ? period.id : makeId(),
        startDate: addDays(period.startDate, group[0]),
        days: group[group.length - 1] - group[0] + 1,
        activeDays: group.map(d => d - group[0]),
    }));
}
