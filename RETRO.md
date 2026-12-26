# Retrospective

Prepared with Codex using my notes, the repository history and the recorded verification. TODOs mark details I still need to supply.

## 1. The hardest bug you hit, and how you found it

When I tried the app, I didn’t see anything fail. The hardest bug recorded in the project was found and debugged by Codex during the production checks. The calculator could show an estimate, but saving it to a public link returned a 503. The estimate runs in the browser, so that part could work even while the deployed server couldn’t reach the database. Local tests used an embedded database and didn’t exercise the hosted connection.

The runtime log reported `SELF_SIGNED_CERT_IN_CHAIN`. The database fix in commit `66509a0` supplied the official Supabase certificate authority to the Postgres client and kept the normal certificate and hostname checks enabled. The production check then created a new report, opened the saved link in a separate request, and confirmed that a synthetic lead could be stored. The clearest evidence was the new report URL opening on the deployed site. That checked a part of the flow that a local estimate or green test run couldn’t cover.

## 2. A decision you reversed during the week

I didn’t like how the first website looked. It felt like a generic AI-generated site, so I asked Codex to rethink it from the user’s point of view. I can point to a change in direction from the version that was already built. I don’t have a specific decision I remember making about the first layout.

The clearest change in the repository is the live, itemized bill next to the workload inputs. Commit `518020f` added that bill, and `b4eefd3` moved the monthly totals into view earlier on phones. The redesigned worksheet shows the input and output charges while someone edits usage. A person changing request volume can see the effect on their current bill before opening a full savings report. That makes the main job of the page easier to see.

I still think more could be done on the design. The new layout addresses how people use the calculator. There are no completed interviews in my notes here that would tell me where it still gets in their way.

## 3. How your intake prompt evolved

I didn’t personally test an earlier version of the intake prompt. Git shows that the developer prompt in the first preserved commit already told the model to return null for unknown model IDs, token counts, and prefix percentages. I don’t have a real earlier model response to show or evidence of a before-and-after prompt change.

The brief’s example says “GPT-4-class” and mentions a long system prompt without reporting a token count. Codex identified that as an ambiguity during design review. Picking an exact model or guessing a token count could give a precise-looking estimate based on data the visitor never supplied. The prompt tells the model to leave those values unknown. It can still convert explicitly stated weekly volumes into a monthly number, flag the conversion, and let the visitor review it.

The later change I can verify is in the intake route tests. They simulate a provider response with `requests: "invalid"`. The validator rejects the string, the route shows the manual fallback, and the visitor can finish the estimate by hand. That was an automated fixture, with no live provider call and no claim that I ran the test myself.

Codex first checked that the production manual fallback appeared while the key was absent. After I configured the key, Codex tested the same English, Hinglish and vague descriptions against the live model. English and Hinglish returned the same fields, and the vague description left missing values blank. Those checks passed and did not produce an earlier prompt failure. The inputs and outcomes are in [PROMPTS.md](PROMPTS.md#production-checks).

I asked Codex to stress-test five more cases. The live model converted lakh and crore values, marked the daily-to-monthly conversion as inferred, left page counts out of the token fields, kept two workloads separate and picked the current model after a switch. All five passed, so these cases did not lead to a prompt or test change.

## 4. Use of AI coding tools

I used Codex to help build Meterline, read the assignment and check whether the app ran. It drafted code and copy, checked provider documentation, wrote and ran tests, and verified the browser flow. When I asked it to run an earlier local build, it reported fixing two stale dependency links before the homepage, sample report and preview image loaded. That diagnosis came from Codex. I didn’t independently trace the dependency issue.

The mistake I flagged myself was the design direction. The first version looked like a generic AI-generated site to me. Having a working page wasn’t enough for me to accept its design. I asked Codex to rethink the page around what a person opening a cost calculator would want to see. The resulting worksheet put an itemized bill next to the usage fields. I still think the design could go further.

I used Codex’s technical checks as evidence about specific behavior, such as whether a report link opened on the deployed site. I kept the assessment of the design and my own ratings separate from that engineering evidence. A test result can confirm a calculation without telling me whether I like how the product presents it.

## 5. Self-rating

- **Discipline — 5/10.** I started on December 22, but my published commits cover only December 22 and 26. I didn’t spread my published progress across the week. Next time I’d set a small daily goal and commit progress each day.
- **Code quality — 7/10.** All 25 tests passed, along with lint, type-check and CI. A later branch review still found two calculator defects, so the early tests missed important cases.
- **Design sense — 6/10.** I noticed the first version looked like a generic AI-generated site and pushed for a redesign. I relied on AI for the design thinking and layout decisions, so I had less ownership of the result than I’d like.
- **Problem-solving — 6/10.** I could spot problems like the generic design and direct AI to work on them. I relied on it for much of the technical fixing, and I need to get better at debugging on my own.
- **Product thinking — 6/10.** Teams can overpay when they use one expensive model for every task. I wanted them to have a clear, trustworthy way to compare cheaper options. I still haven’t validated that problem or the tool through completed customer interviews.
