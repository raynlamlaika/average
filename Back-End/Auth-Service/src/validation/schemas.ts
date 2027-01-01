import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
  name: z.string().trim().min(1).max(50),
}).strict();

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
}).strict();

export const resetPasswordSchema = z.object({
  email: z.string().trim().email(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(32),
}).strict().optional();

export const logoutSchema = refreshTokenSchema;

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type LogoutInput = z.infer<typeof logoutSchema>;
