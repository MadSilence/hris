---
slug: automations
title: Automations
summary: Build flows that act by themselves when something happens to a person, and follow live rules that keep assignments up to date.
audience: [admin]
routes: ["/automations", "/automations/new", "/automations/*"]
keywords: [automations, flows, workflows, rules, live rules, triggers, agents and flows]
updated: 2026-12-10
---

An automation is a flow that runs by itself: when something happens to a person, it sends a message, creates a task, asks for an approval or changes a record. Open **Agents & flows** in the sidebar, if your role allows it.

## Creating a flow

Select **Create**, then pick a template or **Start from scratch**. The editor shows the flow as steps on a canvas.

1. **What starts it.** For example: someone is hired, a last working day comes, a related date comes up (end of probation, a birthday, one of your own date fields), a field changes, someone joins a group, time off is requested or approved, a process is completed, or a schedule.
2. **Who it runs for.** Narrow it to certain teams, offices, countries or any other filter. Empty means everyone.
3. **The steps.** Create a task, ask for approval, start a review, send for signature, send a notification or an email, assign or unassign something (a role, team, office, calendar and more), grant a time-off policy, wait until something is done, or split by a condition. A step can run right away or days later, and can have an "only if" condition. Type **@** in a message to insert details such as the person's name.

An approval or a split divides the flow into paths, each with its own steps.

## Trying it and turning it on

**Test run** walks the flow on a real case from the last 30 days, or a made-up one, and shows what would happen without sending or changing anything. **Send it to me** delivers a test copy to you alone.

**Save draft** keeps your work without running it. **Turn on** checks the flow and asks whether to also handle cases already waiting. Later edits are saved with **Save changes** as a new version.

## The owner

Every flow has an owner, and its emails, tasks and requests come from them. A flow can only do what its owner could do by hand. If the owner leaves or loses that right, or something a step points to is archived or deleted, the flow pauses and the owner is told. Use **Change owner** or **Make me the owner** to hand it on.

## Following what ran

The **Activity** tab lists every run, with filters for **Needs attention**, **Waiting** and **Next 7 days**. **Run history** on a flow shows each step's result. You only see runs about people you are allowed to see.

## Live rules

When you assign people "by filter" — to a role, team, office, policy or calendar — noddo creates a live rule: everyone who matches now, and anyone who matches later, is assigned. People who stop matching lose only what the rule gave them, and a value set by hand always wins. Live rules are listed here too, where you can change or switch them off. The rules giving each office its holiday calendar are kept by noddo and are read-only.

Related: [Scheduled changes](/help/scheduled-changes), [Notifications](/help/notifications).
