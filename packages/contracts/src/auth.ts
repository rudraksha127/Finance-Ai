import { z } from 'zod';
import {
  RISK_APPETITES,
  TIMEFRAMES,
  TRADING_EXPERIENCE_LEVELS,
  TRADING_GOALS,
  TRADING_STYLES,
  MARKET_EXCHANGES,
} from './enums';

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[a-z]/, 'Must contain at least one lowercase letter')
  .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
  .regex(/[0-9!@#$%^&*(),.?":{}|<>_\-]/, 'Must contain a number or special character');

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter email or username'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(100),
    email: z.string().trim().email('Enter a valid email address'),
    mobileCountryCode: z.string().trim().default('+91'),
    mobileNumber: z
      .string()
      .trim()
      .regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),
    password: passwordSchema,
    confirmPassword: z.string(),
    experience: z.enum(TRADING_EXPERIENCE_LEVELS),
    tradingStyle: z.enum(TRADING_STYLES),
    acceptedTerms: z.literal(true, {
      errorMap: () => ({ message: 'You must accept Terms of Service & Privacy Policy' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const verifyOtpSchema = z.object({
  identifier: z.string().trim().min(3),
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
  purpose: z.enum(['REGISTER', 'PASSWORD_RESET', 'TWO_FACTOR']).default('REGISTER'),
  channel: z.enum(['EMAIL', 'WHATSAPP_DEMO']).default('EMAIL'),
});

export const resendOtpSchema = z.object({
  identifier: z.string().trim().min(3),
  purpose: z.enum(['REGISTER', 'PASSWORD_RESET', 'TWO_FACTOR']).default('REGISTER'),
  channel: z.enum(['EMAIL', 'WHATSAPP_DEMO']).default('EMAIL'),
});

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter registered email or mobile number'),
});

export const resetPasswordSchema = z
  .object({
    resetToken: z.string().min(8),
    newPassword: passwordSchema,
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'Passwords do not match',
    path: ['confirmNewPassword'],
  });

export const onboardingSchema = z.object({
  step: z.number().int().min(1).max(4).default(1),
  markets: z.array(z.enum(MARKET_EXCHANGES)).min(1, 'Select at least one market'),
  tradingStyle: z.enum(TRADING_STYLES),
  preferredTimeframes: z.array(z.enum(TIMEFRAMES)).min(1, 'Select at least one timeframe'),
  riskAppetite: z.enum(RISK_APPETITES),
  tradingGoal: z.enum(TRADING_GOALS),
  segments: z.array(z.string()).default(['EQUITY', 'INDEX_FO']),
  notificationsEnabled: z.boolean().default(true),
  defaultCapitalInr: z.number().positive().default(500000),
  maxRiskPerTradePct: z.number().min(0.25).max(5).default(1.5),
  completed: z.boolean().default(false),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ResendOtpInput = z.infer<typeof resendOtpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  verified: boolean;
  onboardingCompleted: boolean;
  experience: string;
  tradingStyle: string;
  riskAppetite: string;
  avatarInitial: string;
  createdAt: string;
}
