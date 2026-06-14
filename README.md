# Grainy

**Against the grain.** A social network that doesn't treat you like a product. Owned by the people who use it.

No AI feeds. No algorithm. No brainrot. Just your friends.

## What is this?

This repo is the landing page and membership gateway for **Grainy**, a community-owned social media co-op. It's a single-page React app built with TypeScript and Vite.

The site serves as both a manifesto and an entry point. To join, you don't sign up with an email — you prove your timing by stopping a hidden timer at exactly 9.00 seconds. Pass the trial, get a unique bumber code, and enter the Discord inner circle.

## Background

Grainy was started by people who left a project called **Breader** after discovering its founder (referred to as **Beetroot**) was running what was publicly called a co-op but was actually a top-down operation. The codebase had red flags, volunteers were being used as free labor, and the community had no real voting power. Grainy is the attempt to do it right — a true co-op with no corporation, no single leader, and no secret control.

## Features

- **Friend-only feeds** — No algorithmic scrolling or AI curation. See only what your friends share.
- **Privacy first** — No data selling, no surveillance. Your information belongs to you.
- **Community owned** — Every funder gets an equal vote. No weighted tiers, no special treatment.
- **No corporate ads** — Only friend-to-friend promotion.
- **Deep customization** — Profiles you can actually make your own.
- **Founders badge** — Permanent recognition for early subscribers.

## Tech stack

- React 19
- TypeScript 6
- Vite 8
- ESLint (flat config)

## Development

```sh
npm run dev      # Start dev server (Vite)
npm run build    # Type-check + production build
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Project structure

```
src/
├── App.tsx       # Main landing page with all sections + join game
├── App.css       # All component styles (scroll reveal, timer, cards, etc.)
├── index.css     # CSS variables, reset, dark mode tokens
└── main.tsx      # Entry point
```

## Governance

Every person who funds Grainy — through Patreon, Substack, or Kickstarter — has equal rights and an equal vote. The board is elected by the community. Anyone can run. Anyone can vote. Feature proposals are discussed and decided openly.

## Funding

- [Patreon](https://patreon.com)
- [Substack](https://substack.com)
- [Kickstarter](https://kickstarter.com)

Subscription features (under $5/month) are voted on by the community.

## License

Not yet licensed. All rights reserved.
