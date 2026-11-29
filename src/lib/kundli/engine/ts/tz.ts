import { EngineError } from '../../engine/contract.ts';

type LocalParts = { year: number; month: number; day: number; hour: number; minute: number; second: number };

const LOCAL_TIME = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function invalid(): EngineError {
  return new EngineError('INPUT_INVALID', false, 'timezone', 'Invalid local date, time, or time zone.');
}

function parseDate(value: string): [number, number, number] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw invalid();
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (year < 1900 || date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw invalid();
  }
  return [year, month, day];
}

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      calendar: 'gregory',
      numberingSystem: 'latn',
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch {
    throw invalid();
  }
}

function partsAt(formatter: Intl.DateTimeFormat, utcMs: number): LocalParts {
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date(utcMs))
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, Number(part.value)])
  ) as Record<string, number>;
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour === 24 ? 0 : parts.hour,
    minute: parts.minute,
    second: parts.second
  };
}

function sameParts(left: LocalParts, right: LocalParts): boolean {
  return left.year === right.year &&
    left.month === right.month &&
    left.day === right.day &&
    left.hour === right.hour &&
    left.minute === right.minute &&
    left.second === right.second;
}

function offsetAt(formatter: Intl.DateTimeFormat, utcMs: number): number {
  const local = partsAt(formatter, utcMs);
  return (Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second) - utcMs) / 60000;
}

export function localToUtc(
  localDate: string,
  localTime: string,
  ianaZone: string
): {
  utcInstant: string;
  offsetMinutes: number;
  ambiguity: 'none' | 'overlap-earlier-chosen';
  tzdataVersion: string;
} {
  const [year, month, day] = parseDate(localDate);
  if (!LOCAL_TIME.test(localTime)) throw invalid();
  const [hour, minute] = localTime.split(':').map(Number);
  const formatter = formatterFor(ianaZone);
  const target = { year, month, day, hour, minute, second: 0 };
  const naiveUtcMs = Date.UTC(year, month - 1, day, hour, minute);
  const offsets = new Set<number>();
  for (let hours = -72; hours <= 72; hours += 1) {
    offsets.add(offsetAt(formatter, naiveUtcMs + hours * 60 * 60 * 1000));
  }

  const candidates = [...offsets]
    .map((offsetMinutes) => ({ utcMs: naiveUtcMs - offsetMinutes * 60000, offsetMinutes }))
    .filter((candidate) => sameParts(partsAt(formatter, candidate.utcMs), target))
    .sort((left, right) => left.utcMs - right.utcMs);
  if (!candidates.length) throw invalid();

  const chosen = candidates[0];
  return {
    utcInstant: new Date(chosen.utcMs).toISOString(),
    offsetMinutes: chosen.offsetMinutes,
    ambiguity: candidates.length > 1 ? 'overlap-earlier-chosen' : 'none',
    // Intl exposes the host's tzdata but not a portable version identifier.
    tzdataVersion: 'runtime-intl'
  };
}
