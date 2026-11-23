import { z } from 'zod';
import type { Graha } from './types.ts';
import { GRAHAS } from './types.ts';
import { DIVISIONAL_CHART_KINDS } from './charts/types.ts';
import { areDashaPeriodsValid } from './dasha-validation.ts';

export const MAX_PLACE_NAME = 60;

const placeSchema = z.object({
  name: z.string().trim().min(1).max(MAX_PLACE_NAME),
  lat: z.number().finite().min(-90).max(90),
  lon: z.number().finite().min(-180).max(180)
});

const birthSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/).nullable(),
  zone: z.string().trim().min(1),
  place: placeSchema
});

const grahaPosSchema = z.object({
  sign: z.number().int().min(0).max(11),
  deg: z.number().finite().min(0).lt(30).optional(),
  retro: z.boolean().optional(),
  nakshatra: z.number().int().min(0).max(26).optional(),
  pada: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
  ambiguous: z.literal(true).optional()
});

const chartSchema = z.object({
  lagna: z.number().int().min(0).max(11).nullable(),
  grahas: z.record(z.enum(GRAHAS), grahaPosSchema)
});

const dashaSubPeriodSchema = z.object({
  graha: z.enum(GRAHAS),
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  durationLabel: z.string().trim().min(1),
  current: z.boolean().optional()
});

const dashaPeriodSchema = z.object({
  graha: z.enum(GRAHAS),
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  durationLabel: z.string().trim().min(1),
  subPeriod: dashaSubPeriodSchema.optional(),
  current: z.boolean().optional()
});

const dashaPeriodsSchema = z.array(dashaPeriodSchema).superRefine((periods, ctx) => {
  if (!areDashaPeriodsValid(periods)) {
    ctx.addIssue({ code: 'custom', message: 'Dasha periods must contain valid, ordered, non-overlapping dates.' });
  }
});

const reportSchema = z.object({
  charts: z.partialRecord(z.enum(DIVISIONAL_CHART_KINDS), chartSchema).optional(),
  dasha: dashaPeriodsSchema.optional()
}).strict();

const metaSchema = z.object({
  engine: z.string().min(1),
  ayanamsa: z.literal('lahiri'),
  houses: z.literal('whole-sign'),
  node: z.literal('mean')
});

const commonSchema = {
  style: z.enum(['north', 'south']),
  chart: chartSchema,
  meta: metaSchema,
  report: reportSchema.optional(),
  flags: z.array(z.enum([
    'time-unknown',
    'time-approximate',
    'lagna-sensitive',
    'moon-boundary',
    'graha-sign-ambiguous',
    'pre-1955-local-clock-note'
  ])).optional()
};

export const kundliSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('manual'), ...commonSchema, birth: birthSchema.optional() }),
  z.object({ mode: z.literal('computed'), ...commonSchema, birth: birthSchema })
]);

export type KundliSchema = z.infer<typeof kundliSchema>;
export type GrahaKey = Graha;
