/*
 * SPDX-FileCopyrightText: 2026 Coffey Labs LLC
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * The development sign-in: an access token, and a refresh token so it renews
 * itself like a real sign-in instead of dying with the access token, set in
 * `.env.development.local` (or `.env.local`).
 *
 * Only a development build reads them. `import.meta.env.DEV` is false in
 * `vite build`, so a production bundle drops these reads, and never carries
 * an admin's token, whichever .env file sets the variables.
 */
export interface DevelopmentToken {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export const developmentToken: DevelopmentToken | null =
  import.meta.env.DEV && import.meta.env.VITE_ACCESS_TOKEN
    ? {
        accessToken: import.meta.env.VITE_ACCESS_TOKEN,
        refreshToken: (import.meta.env.VITE_REFRESH_TOKEN as string | undefined) ?? '',
        expiresIn: Number(import.meta.env.VITE_ACCESS_TOKEN_EXPIRES_IN ?? 86400),
      }
    : null;
