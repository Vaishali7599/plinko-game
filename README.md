# Provably Fair Plinko 🎰

An interactive, provably-fair Plinko game built with **Next.js 14 (App Router)**, **TypeScript**, **Prisma**, and **SQLite**.

Features:

- 🎮 12-row Plinko board with smooth, deterministic path animation  
- 🔐 Commit-reveal provably-fair protocol (serverSeed + clientSeed + nonce)  
- 🎲 Deterministic, seed-replayable engine driven by a xorshift32 PRNG  
- 💰 Symmetric paytable + basic payout calculation  
- ✅ Public `/verify` page to recompute and validate a round  
- 🧠 A11y + UX: keyboard controls, reduced-motion support, mute, Easter eggs  

---

## 1. How to Run Locally

### 1.1. Prerequisites

- Node.js **18+**
- npm (or yarn / pnpm)
- Git

### 1.2. Install dependencies

```bash
git clone https://github.com/ishayashika/plinko-game.git.git
cd plinko-fair

npm install
