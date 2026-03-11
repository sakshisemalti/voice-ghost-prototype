## Voice Ghost Text Prototype
### Gemini CLI Idea #11

This prototype demonstrates inline voice state feedback inside InputPrompt
as ghost text — the approach suggested by jacob314 in his review of PR #18499.

### Setup

```bash
# 1. Create folder and enter it
mkdir voice-ghost-prototype && cd voice-ghost-prototype

# 2. Copy voice-ghost-text-demo.tsx, package.json, tsconfig.json here

# 3. Install dependencies
npm install

# 4. Run the demo
npx ts-node --esm voice-ghost-text-demo.tsx
```

### What it shows

- InputPrompt with cursor rendering (left/right arrow keys work)
- Voice state appears as inline ghost text AFTER the cursor
- Press Alt+V to toggle voice on/off
- States cycle automatically: listening → processing → speaking
- Press Esc to cancel voice
- All 5 states shown at bottom: idle, listening, processing, speaking, error

### Key code pattern

```tsx
{/* Ghost text inline after cursor — jacob314's suggestion */}
{voiceState !== 'idle' && (
  <Text color={ghost.color} dimColor>
    {'  '}{ghost.symbol}{' '}{ghost.text}
  </Text>
)}
```

### Why this matters
This prototype shows exactly that gap filled — voice state inside InputPrompt
where the user is already looking, not in a separate component.

### Screenshot
![Gemini CLI Logo](images/gemini-cli-logo.png)
