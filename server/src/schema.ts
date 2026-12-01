import { z } from 'zod';

export const MAX_TEXT_LENGTH = 4000;

export const analyzeRequestSchema = z.object({
  text: z.string().trim().min(1).max(MAX_TEXT_LENGTH),
});

// Same shape the app's local rule engine returns (src/analyzer/types.ts).
export const riskReportSchema = z.object({
  level: z.enum(['low', 'medium', 'high']),
  redFlags: z.array(z.object({ id: z.string(), plainEnglish: z.string() })),
  nextStep: z.string(),
  source: z.literal('ai'),
  disclaimer: z.string(),
});

export type RiskReport = z.infer<typeof riskReportSchema>;
