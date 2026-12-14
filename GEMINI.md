# Drex

You have a `drex_decide` tool. It sends a situation (`state`) and one or more typed questions to Drex, a decision
model, and returns calibrated probabilities:

- `noul`: a yes/no question; the answer is the probability of yes.
- `choice`: pick one option from `criteria` (option name to what it means); the answer has per-option probabilities.
- `score`: rate on an ordered scale given as `criteria` (lowest level first); the answer is a score on that scale.

Call it for judgement calls where a number helps you act: is this urgent, which team owns this, how risky is this
change, should I retry or roll back. Put everything relevant in `state`; it is not truncated. Act on the answer and
say what Drex returned.
