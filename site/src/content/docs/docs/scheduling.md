---
title: "Scheduling"
description: "Sync every 6 hours and keep the dashboard running with launchd on macOS or crontab on Linux."
---

```sh
fine schedule                  # sync every 6 hours, always-on dashboard
fine schedule --no-dashboard   # same, without the dashboard
fine schedule --remove         # removes everything
```

launchd agents on macOS, crontab lines on Linux (marked `# fine`); logs in `~/.fine/schedule.log`.

Every 6 hours is the most PSD2 allows: banks accept 4 background reads a day per account. `fine sync` by hand counts toward the same limit.
