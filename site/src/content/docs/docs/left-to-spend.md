---
title: "How \"left to spend\" is computed"
description: "The formula behind fine's left to spend for the month, week and day, with income, fixed and annual expenses, savings goal, budgets and amortized purchases."
---

```
income for the month (received + expected)
− fixed expenses for the month
− 1/12 of each planned annual expense
− savings goal
= variable budget
− variable expenses so far
− unspent part of budgets marked "reserve"
= left to spend  →  ÷ days remaining = left to spend per day
```

- **Income**: what arrived this month plus what is still expected from planned income. Without a planned salary, income is the average of the last 3 months.
- **Fixed and annual expenses** come from planned items (`upsert_planned`). An annual expense, like car insurance, weighs 1/12 every month: its [sinking fund](../tools/).
- **Amortized purchases** weigh 1/N per month instead of all in the month you made them.
- **Reserve**: a budget can keep its unspent part aside, so you do not spend it twice.

Ask your AI "how is my left to spend calculated?" and it walks you through your own numbers, or open *How it's calculated* on the dashboard.
