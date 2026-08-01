# Habit Tracker Showdown | One Prompt, Four AI Models

Companion repo for the video: **Free Local AI vs Claude Opus 5 | How Close Are We?** → [YouTube link](https://youtu.be/VaPdy5gNBDs).

Five local LLMs and one frontier model were each given the **exact same prompt, in a single shot**, to build a complete habit-tracker web app in vanilla HTML/CSS/JS. No follow-ups, no edits, no fixes. Everything they produced is in this repo, **untouched — bugs included**.

| Model | Type | Score /30 | Time | Total tokens | Gen speed (t/s) | VRAM |
|---|---|---|---|---|---|---|
| Claude Opus 5 *(reference)* | Cloud | 30/30 | 14 min | 47k | — | — |
| Qwen 3.6 35B A3B | Local | 20/30 | 7 min | 30.234 | 50 | 40 GB |
| Qwen 3.6 27B | Local | 27/30 | 6 min | 22.123 | 22 | 40 GB |
| Gemma 4 12B | Local | 15/30 | 18 min | 28.842 | 25 | 20 GB |
| Gemma 4 26B (A4B) | Local | 0/30 | 5 min | 25.321 | 55 | 32 GB |
| Ornith 1.0 9B | Local | 0/30 | 18 min | 44.100 | 80 | 12 GB |

## Repo structure

```
├── PROMPT.txt          # The exact prompt, verbatim — copy-paste ready
├── README.md           # You are here
├── builds/
│   ├── opus-5/         # Reference build (cloud)
│   ├── qwen-3.6-35b-a3b/
│   ├── qwen-3.6-27b/
│   ├── gemma-4-12b/
│   ├── gemma-4-26b-a4b/
│   └── ornith-1.0-9b/    
```

To try any build: open the `index.html` in that folder in a desktop browser (or run a minimal dev server, e.g. `python -m http.server`). Data persists in your browser's localStorage per the prompt's requirements.

## Test conditions

- **GPU:** Intel Arc Pro B70 32GB & RTX 5070 12GB
- **Backend:** llama.cppVulkan WebUI
- **Quantization:** Q4_K_M for all local models
- **Context:** default
- **Sampling:** default
- **Protocol:** fresh conversation, prompt pasted once, zero follow-up messages, zero code edits. Multi-file outputs saved exactly as labeled by the model.
- Thinking/reasoning tokens counted separately from output tokens for reasoning models.

## Scoring

Each build ran the **same 13-step click-through** in the same order, scored on a 30-point rubric derived from the prompt's own review checklist:

| Category | Points |
|---|---|
| Runs at all without editing code | 5 |
| Add-habit validation (empty, duplicate, out-of-range, visible errors) | 4 |
| 14-day grid: today rightmost, future days blocked, state persists | 4 |
| Streaks + weekly counts correct and live-updating | 4 |
| Filters: colour, behind-target, and combined | 3 |
| Edit in place + delete with confirmation | 3 |
| Dark/light mode persisted across reloads | 2 |
| Empty state + today's column highlighted | 2 |
| Code structure: split files/clear sections, no dead UI | 2 |
| README: run instructions, features, documented streak rule | 1 |
| **Total** | **30** |

## FAQ

**Why one-shot instead of an agent loop?** To isolate raw single-response coding ability under identical conditions. Ornith 1.0 in particular is tuned for agentic multi-turn coding, so this test undersells it somewhat — an agent-loop rematch is planned.

**Why Q4_K_M?** It's the community-default quality/size tradeoff and fits all three local models comfortably in 32GB. A quantization-ladder comparison is a separate video.

**Can I use these builds?** See License below — but you probably shouldn't; some are broken by design of the experiment. If you want a habit tracker, use the best-scoring one as a starting point.

## License

Prompt, scoring materials, and docs: MIT. Model-generated code in `builds/` is published as-is for research/comparison purposes; generated code carries no warranty of any kind, verify before reuse.

---

*Test suite and methodology: Testination standard test suite v1.0. Weekly videos*