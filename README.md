# The Trade Collective

A premium trading education membership portal with referral-based access control.

## What is in this repository

- React + TypeScript + Vite application foundation
- Supabase email/password sign-up and sign-in
- Automatic member profile provisioning
- VT Markets UID submission and manual referral verification workflow
- Admin review interface for approving or rejecting membership requests
- Admin lesson drafting and publishing
- Protected lesson visibility enforced by Supabase Row Level Security
- GitHub Actions build workflow

## Getting started

Read [SETUP.md](./SETUP.md) for Supabase project configuration, SQL migration, admin promotion, and local development instructions.

## Security notes

- VT Markets UID submission is not automatic proof of referral attribution. Verify membership independently before approving.
- Never request broker passwords, trading passwords, OTPs, or other account credentials.
- Never expose Supabase service-role/secret keys in frontend code or `VITE_*` variables.
- Admin roles are assigned manually by the project owner; they cannot be self-selected during public registration.

## Current scope

This is the initial working portal foundation. The structured curriculum, chart lab, quizzes, assessments, videos, and downloadable lesson resources still need to be populated and tested before the platform is considered launch-ready.
