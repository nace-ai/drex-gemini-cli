<a href="https://nace.ai"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-dark.gif">
  <img src="docs/assets/hero-light.gif" alt="Drex for Gemini CLI, by Nace.AI: decisions your agent can branch on. Animated: the user asks Gemini CLI to triage GitHub issue #4121. The model calls drex_decide (drex MCP Server) with the issue as state and three questions, and Drex answers in 192 ms: is_bug, yes at 0.994; label, bug at 0.996; priority, a score of 2.49 (high). The model labels the issue. Each answer is a bar per option. The session is scripted; Drex's numbers are a real drex-max-v2 response.">
</picture></a>

[![Discord: nace-ai](https://img.shields.io/badge/-nace--ai-0c9c78?labelColor=12120f&style=flat-square&logo=discord&logoColor=white)](https://discord.com/invite/nace-ai)
[![X: @NaceAI](https://img.shields.io/badge/-%40NaceAI-0c9c78?labelColor=12120f&style=flat-square&logo=x&logoColor=white)](https://x.com/NaceAI)
[![LinkedIn: Nace AI](https://img.shields.io/badge/-Nace_AI-0c9c78?labelColor=12120f&style=flat-square&logo=data:image/svg%2Bxml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU%2BTGlua2VkSW48L3RpdGxlPjxwYXRoIGZpbGw9IndoaXRlIiBkPSJNMjAuNDQ3IDIwLjQ1MmgtMy41NTR2LTUuNTY5YzAtMS4zMjgtLjAyNy0zLjAzNy0xLjg1Mi0zLjAzNy0xLjg1MyAwLTIuMTM2IDEuNDQ1LTIuMTM2IDIuOTM5djUuNjY3SDkuMzUxVjloMy40MTR2MS41NjFoLjA0NmMuNDc3LS45IDEuNjM3LTEuODUgMy4zNy0xLjg1IDMuNjAxIDAgNC4yNjcgMi4zNyA0LjI2NyA1LjQ1NXY2LjI4NnpNNS4zMzcgNy40MzNjLTEuMTQ0IDAtMi4wNjMtLjkyNi0yLjA2My0yLjA2NSAwLTEuMTM4LjkyLTIuMDYzIDIuMDYzLTIuMDYzIDEuMTQgMCAyLjA2NC45MjUgMi4wNjQgMi4wNjMgMCAxLjEzOS0uOTI1IDIuMDY1LTIuMDY0IDIuMDY1em0xLjc4MiAxMy4wMTlIMy41NTVWOWgzLjU2NHYxMS40NTJ6TTIyLjIyNSAwSDEuNzcxQy43OTIgMCAwIC43NzQgMCAxLjcyOXYyMC41NDJDMCAyMy4yMjcuNzkyIDI0IDEuNzcxIDI0aDIwLjQ1MUMyMy4yIDI0IDI0IDIzLjIyNyAyNCAyMi4yNzFWMS43MjlDMjQgLjc3NCAyMy4yIDAgMjIuMjIyIDBoLjAwM3oiLz48L3N2Zz4%3D)](https://www.linkedin.com/company/nace-ai/)

A [Gemini CLI](https://github.com/google-gemini/gemini-cli) extension that adds `drex_decide`, a tool the model calls
to get calibrated decisions from Drex: a yes/no probability, a pick from options, or a score on a scale.

[Drex](https://nace.ai) is Nace's decision model. It is a top-3 decision model in the world right now ([Artificial Analysis](https://x.com/ArtificialAnlys/status/2132500597731676480)).

## Install

```bash
gemini extensions install https://github.com/nace-ai/drex-gemini-cli
```

Gemini CLI asks for your Drex API key during the install and keeps it in the system keychain. Get a key by signing in at https://console.nace.ai/dashboard and creating one under **API Keys**. New accounts get $5 of credit.
Restart Gemini CLI, then check that `drex` is connected:

```bash
gemini mcp list
```

To set or change the key later, run `gemini extensions config drex DREX_API_KEY`. If you install with
`--skip-settings`, export `DREX_API_KEY` in the shell that starts Gemini CLI instead.

Then ask for a judgement call, for example: *"Use drex_decide: is this stack trace a regression or a flaky test?"*
The extension's `GEMINI.md` tells the model when the tool helps.

## The tool

`drex_decide` takes a `state` (the situation, sent in full) and one or more `questions`, keyed by ids you choose:

| Type | Question | Answer |
|---|---|---|
| `noul` | `{"type":"noul","instructions":"Is this urgent?"}` | the probability of yes |
| `choice` | `{"type":"choice","instructions":"Which team?","criteria":{"billing":"...","tech":"..."}}` | the option, with per-option probabilities |
| `score` | `{"type":"score","instructions":"How severe?","criteria":["low","medium","high"]}` | a score on the scale, lowest level first |

The result is a one-line summary, then Drex's full response as JSON:

```
is_urgent: noul 0.989 | route: choice billing (0.980) | severity: score 2.22 (high)
{"model":"drex-max-v2","answers":{...},"usage":{...},"request_id":"req_..."}
```

Errors (a bad input, a missing or rejected key, rate limits after two retries) come back as an error result, so the
agent keeps going. The shared contract is [`SPEC.md`](https://github.com/nace-ai/drex-agent-tools/blob/main/SPEC.md)
in `nace-ai/drex-agent-tools`; `test/` replays its fixtures.

## Configuration

| Variable | Default | |
|---|---|---|
| `DREX_API_KEY` | (required) | your Nace API key |
| `DREX_MODEL` | `drex-latest` | the model when the call names none |
| `DREX_BASE_URL` | `https://console.nace.ai` | the API host |


Gemini CLI passes only `DREX_API_KEY` (through the setting, or the exported variable) and non-secret variables
such as `DREX_MODEL` to the extension.

## What it sends

Each call is one `POST https://console.nace.ai/v1/systemone` with your key, the `state` and the `questions`, and
nothing else from your session. It names itself with `X-Nace-Client: drex-gemini-cli/<version>`, so its usage shows up
as its own channel, and passes on the name your MCP host gives itself as `X-Nace-Agent` (Gemini CLI sends
`gemini-cli-mcp-client`), so Drex can tell which agent made the call.

## Limits

- On a personal Google account Gemini CLI now hands over to Antigravity CLI. There, install
  [drex-antigravity](https://github.com/nace-ai/drex-antigravity) instead: `agy plugin import gemini` converts this
  extension, but the converted copy never receives your key.
- Requires Node.js 20.3 or later (Gemini CLI already needs Node 20).
- The model decides when to call `drex_decide`; nothing calls it automatically.

## Development

```bash
npm test                                  # no dependencies to install
gemini extensions link .                  # use this checkout in Gemini CLI
```

## Support

For questions or support, reach out in the Nace Discord: https://discord.com/invite/nace-ai

X: https://x.com/NaceAI

LinkedIn: https://www.linkedin.com/company/nace-ai/

## License

Apache-2.0
