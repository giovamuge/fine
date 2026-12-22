---
title: "Tools and prompts"
description: "The MCP tools, prompts and alerts fine gives your AI: left to spend, search, categorization rules, tags, budgets, planned expenses, amortization."
---

You talk to your AI; it calls these tools.

| Tool | What it does |
|---|---|
| `status` | left to spend this month, week and day, with alerts |
| `list_accounts`, `sync`, `balance_history` | accounts, manual sync, balance over time |
| `search_transactions`, `monthly_summary`, `trend`, `recurring` | transactions, monthly totals, 12-month trend, subscriptions |
| `list_uncategorized`, `categorize`, `list_rules`, `delete_rule` | categorization with rules that learn |
| `list_categories`, `upsert_category`, `update_category`, `delete_category` | customizable categories |
| `tag_transactions`, `untag_transactions`, `list_tags`, `delete_tag` | free-form tags, many per transaction |
| `upsert_budget`, `preview_budget`, `delete_budget`, `budget_status` | rule-based [budgets](../budgets/) and goals |
| `upsert_planned`, `delete_planned`, `list_planned`, `sinking_funds`, `set_savings_goal` | salary, fixed and annual expenses, savings goal |
| `amortize` | spread a large expense over N months |

## Prompts

`weekly-review`, `categorize-pending`, `monthly-plan`: ready-made conversations your client shows as commands.

## Alerts

Budgets exceeded or spent too fast, upcoming annual expenses, new subscriptions, unusual expenses, expiring consent, failed sync. `status` returns them; with [ntfy](https://ntfy.sh) configured, the most important ones arrive as a daily notification.

## Language

Messages (CLI, notifications, MCP) are in English. For Italian set `language = "it"` in `~/.fine/config.toml` or `FINE_LANG=it`. The dashboard follows the browser language. Default categories are stored in Italian; your AI answers in your language.
