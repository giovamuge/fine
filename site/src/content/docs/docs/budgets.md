---
title: "Budgets"
description: "Rule-based budgets in fine: spending limits, savings and income goals over any period, combining categories, tags, merchants, accounts and dates."
---

A budget is a goal (`max_spend`, `min_save`, `min_income`), an amount, a period (`week`, `month`, `quarter`, `year`, `rolling`, `custom`) and a rule combining categories, tags, text, accounts, amounts and dates with `all`, `any`, `not`. Optional: rollover, alert thresholds and `reserve`.

```json
{ "name": "Leisure", "amount": 300, "period": { "type": "month", "start_day": 27 }, "rollover": "surplus",
  "rule": { "all": [ { "category": ["Ristoranti e bar", "Svago"] }, { "not": { "tag": ["lavoro"] } } ] } }
```

Create them by asking your AI ("budget 300 € a month for restaurants, excluding #work lunches") or in the dashboard's visual editor. Your AI checks the rule with `preview_budget`, which lists the transactions that would count, before saving it.

## Examples

- **A trip**: 800 € between two dates, counting everything tagged `#london`, cash basis, reserved so it leaves the monthly left to spend.
- **Amazon**: 50 € a month, matching the text `amazon`.
- **Saving**: at least 200 € a month moved to savings categories.
