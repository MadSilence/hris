# Words — ai-answers

Every string inside the answer area, per frame, as drawn (English, sentence case). Sample names and data are examples; the code fills real ones. Fixed product strings are marked **bold** in the spec.

## Fixed product strings (word for word)

| Where | Text |
|---|---|
| Link buttons | Open in Calendar · Open profile · Open as report · Open my time off · Open Anna’s time off · Open in Organization · Open in Inbox · Open Tasks · Open in Reports · Open my profile · Open org chart · {unit} |
| People list, more rows | Show all {n} in People |
| Someone who left | Left on {Ddd, d Mon} |
| Person card labels | Manager · Team · Local time · Email |
| Person card, hidden fields | Other details are private |
| Person status | Off until {Ddd, d Mon} · Last day {Ddd, d Mon} · Starts {Ddd, d Mon} |
| Number, as of | Today, {d Mon} · {d}–{d} {Mon} |
| Balance | {n} days left · Until {d Mon} · {n} days of {Policy} are waiting for approval |
| Hidden item | 1 more you can’t see · {n} more you can’t see |
| Table | Showing {n} of {total} rows · Total · Nobody matches |
| Help | From the handbook |
| Page card | Go |
| Changes | Now · Scheduled · From {Ddd, d Mon} |
| Tasks | {n} day late · {n} days late |
| Cards, top line | Drafted by AI — review before sending · … before applying · … before deciding · … before saving |
| Cards, buttons | Dismiss · Edit · Send request · Approve · Decline · Apply · Save report · Try again · Ask again |
| Leave decision | Add a comment (optional) |
| Card after | Request sent to {Full name} · {hh:mm} · Dismissed — nothing was sent · This draft expired after 30 minutes. Data may have changed. · We couldn’t send it: {reason}. Nothing was sent. |
| Working | Checking time off… · Looked through {n} people in {Team} · Counting days (examples — the step names come from the tools) |
| Limit | Your requests for today are used up. You can ask again from {hh:mm} — in {n} hours. |
| Counts | 1 day / 3 days · 1 person / 3 people · 1 row / 14 rows |

The answer sentences in the frames are examples of the voice (see `RULES-ai-voice.md`); the model writes them.

## Per frame, as drawn

## A01-People-list-and-person

- Who in Design is off next week?
- in Design are off next week, 7–11 Dec.
- Three people
- AL
- Anna Lee
- Annual leave
- 7–11 Dec
- EB
- Emma Brown
- 8 Dec – 3 Jan
- LG
- Lucy Green
- Personal day
- Wed, 9 Dec
- Open in Calendar
- Who is Emma’s manager?
- reports to .
- Peter Clark
- PC
- Head of Design
- Manager
- John Smith
- JS
- Team
- Design
- Local time
- 14:32 · Vilnius
- Email
- peter.clark@acme.com
- Open profile
- About: People · 20
- Ask, search or tell noddo what to do

## A02-Number-and-balance

- How many people do we have?
- Acme has 42 people today.
- 42
- people
- Today, 10 Dec
- Open as report
- How many vacation days do I have left?
- You have of Annual leave left this year.
- 24 days
- Annual leave
- Until 31 Dec
- 24
- days left
- Personal days
- 2
- 3 days of Annual leave are waiting for approval
- Open my time off
- About: People · 20
- Ask, search or tell noddo what to do

## A03-Two-person-cards

- Who manages Anna and Lucy?
- Anna and Lucy both report to . Lucy also works with on the Atlas project.
- Sarah Wilson
- Peter Clark
- SW
- Head of design
- Manager
- Mark Davis
- MD
- Team
- Design
- Local time
- 14:32 · London
- Email
- sarah.wilson@acme.com
- PC
- Head of product
- Off until Fri, 11 Dec
- John Smith
- JS
- Product
- 16:32 · Vilnius
- peter.clark@acme.com
- Open in Organization
- About: People · 20
- Ask, search or tell noddo what to do

## A04-Number-and-list

- How many people joined this year?
- How many people joined this year, and who are they?
- 8 people joined Acme this year. The three latest are below.
- 8
- people joined
- 1 Jan – 10 Dec
- AL
- Anna Lee
- Product designer
- 22 Jun
- LG
- Lucy Green
- Designer
- 16 Oct
- NW
- Noah Wright
- Backend engineer
- 26 May
- Open as report
- About: People · 20
- Ask, search or tell noddo what to do

## A05-How-to-steps

- How do I ask for time off?
- Three steps, from your profile:
- Open your profile.
- Go to the tab.
- Time off
- Press , pick the days and send.
- Request time off
- Your manager, , gets it in her Inbox. More in .
- Sarah Wilson
- SW
- Requesting time off
- Open my time off
- About: People · 20
- Ask, search or tell noddo what to do

## A06-Table

- Headcount by department and office
- Acme has 42 people. Here they are by department and office.
- Department
- Office
- People
- Design
- London
- 6
- Remote
- 2
- Engineering
- Berlin
- 9
- 7
- Sales
- Amsterdam
- 5
- Support
- Dublin
- 4
- Total
- 42
- Showing 6 of 14 rows
- Open as report
- And in Finance in Madrid?
- Nobody in Finance works from Madrid.
- Nobody matches
- About: People · 20
- Ask, search or tell noddo what to do

## A07-Dates

- What holidays are left this year?
- Three public holidays are left this year in your offices, then New Year’s Day.
- Dec
- 24
- Christmas Eve
- Thursday · half day · all offices
- 25
- Christmas Day
- Friday · all offices
- 28
- Boxing Day
- Monday · London
- Jan
- 1
- New Year’s Day
- Open in Calendar
- Any in February?
- There are no public holidays in February in your offices.
- About: People · 20
- Ask, search or tell noddo what to do

## A08-Help-pages

- Parental leave in Spain
- What is our parental leave policy in Spain?
- In Spain, each parent gets of paid leave.
- 16 weeks
- The first 6 weeks are taken right after the birth.
- The other 10 weeks can be taken within the first year, in whole weeks.
- Pay comes from Social Security; Acme tops it up to your full salary.
- From the handbook
- Who can take it, how long, and how pay works.
- Requesting time off
- How to send a request and who approves it.
- About: People · 20
- Ask, search or tell noddo what to do

## A09-Take-me-there

- Org chart by teams
- Take me to the org chart by teams
- Here’s the org chart, grouped by team.
- Org chart
- Organization
- Grouped by team
- Go
- Show me who joined this year
- 8 people joined Acme this year.
- People
- Joined in 2026
- About: People · 20
- Ask, search or tell noddo what to do

## A10-People-list-states

- People list states
- Who works in London?
- 23 people work from the London office. Here are the first five.
- AL
- Anna Lee
- Product designer
- Design
- SW
- Sarah Wilson
- Head of design
- EB
- Emma Brown
- Content designer
- LG
- Lucy Green
- Designer
- MS
- Mia Scott
- Office manager
- People
- Show all 23 in People
- Who left Sales this year?
- One person left Sales this year.
- RH
- Ryan Hall
- Left on Mon, 30 Nov
- Account executive
- About: People · 20
- Ask, search or tell noddo what to do

## A11-Person-states

- Person card states
- Who is David King?
- David King is an engineering manager in Web app.
- DK
- David King
- Engineering manager
- Team
- Web app
- Local time
- 14:32 · London
- Other details are private
- Open profile
- Who is Ryan Hall?
- Ryan Hall was an account executive in Sales. Ryan’s last working day was 30 November.
- RH
- Ryan Hall
- Account executive
- Left on Mon, 30 Nov
- Manager
- Grace Allen
- Sales
- About: People · 20
- Ask, search or tell noddo what to do

## A12-Number-states

- Number states
- How many people do we have, and how many joined and left this year?
- Acme has 42 people today. 8 joined and 3 left this year.
- 42
- people
- 8
- joined this year
- 3
- left this year
- Today, 10 Dec
- Open as report
- How many joined in November?
- Nobody joined in November.
- 0
- people joined in November
- 1–30 Nov
- About: People · 20
- Ask, search or tell noddo what to do

## A13-Balance-states

- Balance states
- How many days off does Anna have?
- Anna has 24 days of Annual leave left this year.
- Annual leave
- Until 31 Dec
- 24
- days left
- Personal days
- 2
- Learning days
- 3
- 1 more you can’t see
- Open Anna’s time off
- How many vacation days do I have?
- No time off policy is set for you yet, so there’s no balance to show. Your admin sets policies in Settings.
- About: People · 20
- Ask, search or tell noddo what to do

## A14-What-changes-when

- What changes when
- Why did my manager change?
- Your manager changed on 1 December, when Design and People were reorganized. Your team changes on 1 January.
- Manager
- Now
- → Sarah Wilson
- Mark Davis
- From Tue, 1 Dec
- Team
- Scheduled
- → Web app
- Platform
- From Fri, 1 Jan
- Open my profile
- About: People · 20
- Ask, search or tell noddo what to do

## A15-Waiting-on-you

- Waiting on you
- What do I need to approve?
- Three time off requests wait for you.
- OW
- Olivia White
- Annual leave · 5 days
- 14–18 Dec
- TC
- Tom Clark
- Personal day · 1 day
- Fri, 18 Dec
- JH
- Jack Hill
- Annual leave · 3 days
- 28–30 Dec
- Open in Inbox
- Anything else?
- Nothing else waits for you.
- About: People · 20
- Ask, search or tell noddo what to do

## A16-Your-tasks

- Your tasks
- What are my tasks?
- You have three open tasks. One is late.
- Sign the new handbook
- Documents
- 2 days late
- Plan Ben’s first week
- Ben Adams · Lifecycle
- Mon, 14 Dec
- Review Anna’s probation
- Anna Lee · Reviews
- Fri, 18 Dec
- Open Tasks
- About: People · 20
- Ask, search or tell noddo what to do

## A17-Teams

- Teams in Engineering
- What teams are in Engineering?
- Engineering has three teams.
- Engineering
- Head: Chris Baker
- 16 people
- Platform
- 7 people
- Web app
- Head: David King
- 6 people
- QA
- Head: Tom Clark
- 3 people
- Open org chart · Engineering
- About: People · 20
- Ask, search or tell noddo what to do

## A18-Bar-chart

- Hires per month
- Hires per month this year
- 8 people joined Acme this year. March had the most, with two.
- 2026 · 8 people
- Open as report
- About: People · 20
- Ask, search or tell noddo what to do

## A19-Line-chart

- Headcount this year
- How has our headcount changed this year?
- Acme grew from 34 to 42 people this year.
- Headcount
- 1 Jan – 10 Dec 2026
- June
- People → 37
- Open as report
- About: People · 20
- Ask, search or tell noddo what to do

## A20-Donut

- People by office
- Where do our people work?
- More than half of Acme works from London.
- Today, 10 Dec
- People
- Share
- London
- 23
- 55%
- Remote
- 11
- 26%
- Other offices
- 8
- 19%
- Open as report
- About: People · 20
- Ask, search or tell noddo what to do

## A21-Too-much-to-draw

- Headcount by department
- Headcount by department, as a chart
- Engineering is the biggest department, with 16 people. Ten departments in all — the five biggest are here, the rest in O
- People by department
- Today, 10 Dec · 42 people
- Open in Reports
- About: People · 20
- Ask, search or tell noddo what to do

## C01-Leave-request

- Book 21–23 Dec off
- Book me 21 to 23 December off
- Here’s your request. Nothing is sent until you press Send request.
- Drafted by AI — review before sending
- Annual leave request
- Dates
- Mon, 21 Dec – Wed, 23 Dec
- Days
- 3 days
- Balance
- →
- 24 days
- 21 days
- Approver
- Sarah Wilson
- SW
- Dismiss
- Edit
- Send request
- And 28 Dec to 8 Jan
- Here’s the request, with two things to check first.
- Mon, 28 Dec – Fri, 8 Jan
- 9 days · 1 Jan is a holiday
- 4 days
- −5 days
- This takes you 5 days below zero. Your policy allows up to 2.
- Anna Lee from Design is off 28–31 Dec too.
- About: People · 20
- Ask, search or tell noddo what to do

## C02-Leave-decision

- Requests waiting for you
- What do I need to approve?
- One request waits for you.
- Drafted by AI — review before deciding
- Olivia White · Annual leave
- Dates
- Mon, 14 Dec – Fri, 18 Dec · 5 days
- Balance
- 11 days left after this
- Also off
- Nobody else in Sales
- Add a comment (optional)
- Dismiss
- Decline
- Approve
- About: People · 20
- Ask, search or tell noddo what to do

## C03-Hours-and-profile-change

- Hours and team change
- Log my hours for yesterday, 9 to 5:30 with a half-hour break
- Here are your hours for Tuesday.
- Drafted by AI — review before applying
- Hours for Tue, 8 Dec
- Worked
- 09:00–17:30
- Break
- 30 min
- Total
- 8h
- Dismiss
- Apply
- Move Peter, Olivia and John to Web app from 1 Jan
- Here’s the change for 3 people. Nothing changes until you press Apply.
- Team change · 3 people
- Peter Brown
- →
- Platform
- Web app
- Olivia White
- Sales
- John Miller
- Finance
- From
- Fri, 1 Jan
- Edit
- About: People · 20
- Ask, search or tell noddo what to do

## C04-Assignment-and-report

- Policy and report
- Give the Design team the remote work allowance from January
- Here’s the policy for Design.
- Drafted by AI — review before applying
- Policy · Remote work allowance
- Who
- Design team · 6 people
- From
- Fri, 1 Jan
- Replaces
- Nothing — it’s new for them
- Dismiss
- Apply
- Save a report of hires per month this year
- Here’s the report. It goes to your reports when you save it.
- Drafted by AI — review before saving
- Report · Hires per month, 2026
- Counts
- People who joined, by month
- Who sees it
- Only you
- 8
- people joined this year
- Save report
- About: People · 20
- Ask, search or tell noddo what to do

## C05-After-a-card

- Card states
- Sent.
- Request sent to Sarah Wilson
- · 14:32
- Open my time off
- Here’s your request.
- Dismissed — nothing was sent
- Annual leave request
- Dates
- Mon, 21 Dec – Wed, 23 Dec
- We couldn’t send it: your balance changed a moment ago. Nothing was sent.
- Try again
- Here’s the change for 3 people.
- Team change · 3 people
- From
- Fri, 1 Jan
- This draft expired after 30 minutes. Data may have changed.
- Ask again
- About: People · 20
- Ask, search or tell noddo what to do

## R01-Working

- Working
- How many days off did Design take this year?
- Looked through 6 people in Design
- Checking their time off…
- Counting days
- Who is off today?
- Checking time off…
- About: People · 20
- Ask, search or tell noddo what to do

## R02-Asking-back

- Asking back
- Who hasn’t signed the handbook?
- Which people do you mean?
- Your department
- Peter’s reports
- When is Anna off?
- There are three people called Anna. Which one?
- Anna Lee
- AL
- Anna Smith
- AS
- Anna Berg
- AB
- About: People · 20
- Ask, search or tell noddo what to do

## R03-Hidden-and-partial

- Hidden and partial
- Who in Design is off next week?
- Three people in Design are off next week.
- AL
- Anna Lee
- Annual leave
- 7–11 Dec
- EB
- Emma Brown
- 8 Dec – 3 Jan
- 1 more you can’t see
- Open in Calendar
- How much did Anna work last week, with overtime?
- Anna worked 38 hours last week.
- Overtime couldn’t be checked: Attendance isn’t turned on for Design.
- About: People · 20
- Ask, search or tell noddo what to do

## R04-Limit-reached

- Limit reached
- Who in Design is off next week?
- Three people in Design are off next week, 7–11 Dec.
- Your requests for today are used up. You can ask again from 00:00 — in 3 hours.
- About: People · 20
- Ask, search or tell noddo what to do

## W01-Panel-400

- Who in Design is off next week?
- in Design are off next week, 7–11 Dec.
- Three people
- AL
- Anna Lee
- Annual leave
- 7–11 Dec
- EB
- Emma Brown
- 8 Dec – 3 Jan
- LG
- Lucy Green
- Personal day
- Wed, 9 Dec
- Open in Calendar
- Who is Emma’s manager?
- reports to .
- Peter Clark
- PC
- Head of Design
- Manager
- John Smith
- JS
- Team
- Design
- Local time
- 14:32 · Vilnius
- Email
- peter.clark@acme.com
- Open profile
- About: People · 20
- Ask, search or tell noddo what to do

## W02-Panel-360

- Who in Design is off next week?
- in Design are off next week, 7–11 Dec.
- Three people
- AL
- Anna Lee
- Annual leave
- 7–11 Dec
- EB
- Emma Brown
- 8 Dec – 3 Jan
- LG
- Lucy Green
- Personal day
- Wed, 9 Dec
- Open in Calendar
- Book me 21 to 23 December off
- Here’s your request. Nothing is sent until you press Send request.
- Drafted by AI — review before sending
- Annual leave request
- Dates
- Mon, 21 Dec – Wed, 23 Dec
- Days
- 3 days
- Balance
- →
- 24 days
- 21 days
- Approver
- Sarah Wilson
- SW
- Dismiss
- Edit
- Send request
- About: People · 20
- Ask, search or tell noddo what to do

## W03-Chat-screen-760

- Design off next week
- People
- Who in Design is off next week?
- in Design are off next week, 7–11 Dec.
- Three people
- AL
- Anna Lee
- Annual leave
- 7–11 Dec
- EB
- Emma Brown
- 8 Dec – 3 Jan
- LG
- Lucy Green
- Personal day
- Wed, 9 Dec
- Open in Calendar
- Who is Emma’s manager?
- reports to .
- Peter Clark
- PC
- Head of Design
- Manager
- John Smith
- JS
- Team
- Design
- Local time
- 14:32 · Vilnius
- Email
- peter.clark@acme.com
- Open profile
- Book me 21 to 23 December off
- Here’s your request. Nothing is sent until you press Send request.
- Drafted by AI — review before sending
- Annual leave request
- Dates
- Mon, 21 Dec – Wed, 23 Dec
- Days
- 3 days
- Balance
- →
- 24 days
- 21 days
- Approver
- Sarah Wilson
- SW
- Dismiss
- Edit
- Send request
- About: People · 20
- Ask, search or tell noddo what to do
