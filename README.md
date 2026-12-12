# The Trade Collective

A premium trading education platform for members of The Trade Collective.

## Status
The repository foundation is being initialized. Planned stack: React, TypeScript, Vite, Tailwind CSS, and Supabase.

## Core workflow
1. Visitors create an account or log in.
2. Members submit their VT Markets UID/referral details for review.
3. An administrator independently verifies referral attribution and approves or rejects the application.
4. Only approved members can access protected lessons and learning resources.

A UID submission is not proof of referral attribution. Never request or store a broker password. Membership status and admin privileges must be enforced server-side and with Supabase Row Level Security, not only hidden in the UI.

See `SETUP.md` for configuration and implementation milestones.