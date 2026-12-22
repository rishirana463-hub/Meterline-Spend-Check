# Metrics

## North Star

Count qualified conversations held each month originating from a Spend Check report. A qualified conversation means the participant owns or strongly influences an LLM API budget, has a recurring workload they can change, and confirms that their volumes and modeled opportunity meet the sales team’s minimum. Persist the qualification criterion before reporting trends. Calls held capture a stronger form of intent than raw emails, and the tool is used whenever workload or prices change rather than daily.

## Three input metrics

1. **Visit-to-completed-report rate**, with a breakdown by source and manual or AI-assisted path. A visitor who leaves because they cannot find their inputs has a different problem from a visitor who reads the report and declines a call.
2. **Report-to-qualified-booking rate.** Focus on reports with projected savings over $1,000/month and compare performance before and after a clear action in the dashboard.
3. **Qualified show rate.** Measure how often a qualified booked call becomes a held conversation. Record whether the participant brought billing or workload evidence.

## First instrumentation

Start with landing visits, calculator starts, intake outcome, calculation completed, public link created, report opened, lead form stored, booking created and meeting held. Use a random event identifier for anonymous sessions and attach the report ID only after explicit publication. Capture task and spend bands in aggregate. Keep raw text, email, company and model-run payloads out of analytics. Label example activity to prevent it entering conversion metrics.

## Change direction

After 100 completed reports from the intended audience, if at least 20 show the high-savings CTA and fewer than two lead to qualified booked calls, inspect the report with at least five of those visitors before pushing more traffic. If the numbers are credible but action feels risky, improve evaluation guidance. If setup is the blocker, prioritise verified usage import.
