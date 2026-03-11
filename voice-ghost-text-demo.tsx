#!/usr/bin/env node
/**
 * Voice State Ghost Text Prototype
 * Demonstrates inline voice state feedback inside InputPrompt
 * Author: Sakshi Semalti (@sakshisemalti)
 * GSoC 2026 — Gemini CLI Idea #11
 */

import React, { useState, useEffect, useRef } from 'react';
import { render, Box, Text, useInput, useApp } from 'ink';

// ─── Voice State Types ───────────────────────────────────────────────────────

type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

interface VoiceGhostConfig {
  text: string;
  color: string;
  symbol: string;
}

const VOICE_GHOST: Record<VoiceState, VoiceGhostConfig> = {
  idle:       { text: '',                  color: 'gray',    symbol: '' },
  listening:  { text: 'Listening...',      color: 'green',   symbol: '●' },
  processing: { text: 'Processing...',     color: 'yellow',  symbol: '◌' },
  speaking:   { text: 'Speaking...',       color: 'cyan',    symbol: '▶' },
  error:      { text: 'Voice unavailable', color: 'red',     symbol: '⚠' },
};

// ─── useVoiceOrchestrator Hook ───────────────────────────────────────────────

function useVoiceOrchestrator() {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [isActive, setIsActive] = useState(false);

  // Simulate state transitions (in real impl: driven by Live API events)
  const activate = () => {
    setIsActive(true);
    setVoiceState('listening');
  };

  const deactivate = () => {
    setIsActive(false);
    setVoiceState('idle');
  };

  // Demo: auto-cycle through states when active
  useEffect(() => {
    if (!isActive) return;

    const states: VoiceState[] = ['listening', 'processing', 'speaking', 'listening'];
    const timings = [2000, 1500, 2000, 2000];
    let idx = 0;

    const cycle = () => {
      if (!isActive) return;
      idx = (idx + 1) % states.length;
      setVoiceState(states[idx]);
    };

    const timers: ReturnType<typeof setTimeout>[] = [];
    let accumulated = 0;
    timings.forEach((t, i) => {
      accumulated += t;
      timers.push(setTimeout(() => {
        if (i < timings.length - 1) cycle();
      }, accumulated));
    });

    return () => timers.forEach(clearTimeout);
  }, [isActive]);

  return { voiceState, isActive, activate, deactivate };
}

// ─── InputPrompt with Ghost Text ─────────────────────────────────────────────

function InputPromptWithVoice() {
  const [input, setInput] = useState('');
  const [cursorPos, setCursorPos] = useState(0);
  const { voiceState, isActive, activate, deactivate } = useVoiceOrchestrator();
  const { exit } = useApp();

  const ghost = VOICE_GHOST[voiceState];

  useInput((char, key) => {
    if (key.ctrl && char === 'c') {
      exit();
      return;
    }

    // Ctrl+V toggles voice (mirrors fayerman's PR #18499 keybinding)
    if (key.ctrl && char === 'v') {
      if (isActive) deactivate();
      else activate();
      return;
    }

    if (key.escape && isActive) {
      deactivate();
      return;
    }

    if (key.return) {
      setInput('');
      setCursorPos(0);
      return;
    }

    if (key.backspace || key.delete) {
      if (cursorPos > 0) {
        setInput(prev => prev.slice(0, cursorPos - 1) + prev.slice(cursorPos));
        setCursorPos(prev => prev - 1);
      }
      return;
    }

    if (key.leftArrow) {
      setCursorPos(prev => Math.max(0, prev - 1));
      return;
    }

    if (key.rightArrow) {
      setCursorPos(prev => Math.min(input.length, prev + 1));
      return;
    }

    if (char && !key.ctrl && !key.meta) {
      setInput(prev => prev.slice(0, cursorPos) + char + prev.slice(cursorPos));
      setCursorPos(prev => prev + 1);
    }
  });

  const beforeCursor = input.slice(0, cursorPos);
  const atCursor = input[cursorPos] || ' ';
  const afterCursor = input.slice(cursorPos + 1);

  return (
    <Box flexDirection="column" paddingX={1}>

      {/* Header */}
      <Box marginBottom={1}>
        <Text bold color="blueBright">Gemini CLI</Text>
        <Text color="gray"> — Voice Ghost Text Prototype</Text>
      </Box>

      {/* InputPrompt with inline ghost text */}
      <Box>
        {/* Prompt symbol */}
        <Text color="greenBright" bold>❯ </Text>

        {/* Text before cursor */}
        <Text>{beforeCursor}</Text>

        {/* Cursor */}
        <Text backgroundColor="white" color="black">{atCursor}</Text>

        {/* Text after cursor */}
        <Text>{afterCursor}</Text>

        {/* ── GHOST TEXT: voice state inline after cursor ── */}
        {voiceState !== 'idle' && (
          <Text color={ghost.color} dimColor>
            {'  '}{ghost.symbol}{' '}{ghost.text}
          </Text>
        )}
      </Box>

      {/* Status bar */}
      <Box marginTop={1} flexDirection="column">
        <Text color="gray">─────────────────────────────────────────</Text>
        <Box>
          <Text color="gray">Voice: </Text>
          <Text color={ghost.color} bold>
            {voiceState.toUpperCase()}
          </Text>
          <Text color="gray">  │  Alt+V to toggle  │  Esc to cancel  │  Ctrl+C to exit</Text>
        </Box>
      </Box>

    </Box>
  );
}

// ─── State Transition Demo ────────────────────────────────────────────────────

function StateDemo() {
  const states: VoiceState[] = ['idle', 'listening', 'processing', 'speaking', 'error'];
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setCurrent(prev => (prev + 1) % states.length);
    }, 1800);
    return () => clearInterval(t);
  }, []);

  return (
    <Box flexDirection="column" marginTop={1} paddingX={1}>
      <Text color="gray">All states:</Text>
      <Box>
        {states.map((s) => {
          const g = VOICE_GHOST[s];
          const active = states[current] === s;
          return (
            <Box key={s} marginRight={2}>
              <Text
                color={active ? g.color : 'gray'}
                bold={active}
                dimColor={!active}
              >
                {g.symbol || '○'} {s}
              </Text>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

function App() {
  return (
    <Box flexDirection="column" paddingY={1}>
      <InputPromptWithVoice />
      <StateDemo />
    </Box>
  );
}

render(<App />);
