/**
 * PURPOSE
 *
 *   The address a person's browser talks to when signing up, signing in or signing out. Every
 *   request here passes Better Auth's own checks: where it came from, and how many attempts the
 *   same address has made lately.
 *
 * SUMMARY
 *
 *   - Hands every GET and POST under /api/auth/ to Better Auth.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   toNextJsHandler
 *     Better Auth's own adapter for a Next.js route handler, built per request around the one
 *     Better Auth instance, which is made on first use (see the auth module). The rate limits and the origin check
 *     run here, which is why the forms post to this route rather than calling auth.api on the
 *     server (see ../../../../lib/auth.ts).
 *
 * → ../../../../lib/auth.ts
 */
import { toNextJsHandler } from 'better-auth/next-js'
import { getAuth } from '@/lib/auth'

export const GET = (request: Request) => toNextJsHandler(getAuth()).GET(request)
export const POST = (request: Request) => toNextJsHandler(getAuth()).POST(request)
