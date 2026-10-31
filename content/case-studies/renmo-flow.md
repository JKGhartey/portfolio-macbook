## One Application, Start to Finish

[Renmo Homes](https://renmohomes.com) lets people in Ghana pay monthly for rent, personal items and cars instead of in lump sums. Behind every "you're approved" is an application that passes through four people in three different apps.

As **Tech Lead for the frontend team and the BPM unit**, I own the frontends that application moves through. The other two Renmo folders cover each product on its own: Renmo Client and Renmo Super Admin. This one follows a single application across all of them, because the hardest problems weren't inside any one app. They were in the handoffs between them.

## The Flow

1. **The client applies** in Renmo Client: income check, employment details, documents, Ghana Card and a selfie.
2. **An admin reviews it** in Super Admin, follows along as the data comes in, and approves what's been submitted.
3. **The admin schedules a verification officer** for a field visit.
4. **The officer does the visit** in the Verification Officer app and sends back a verdict.
5. **The admin reviews the verdict** and gives the final approval.

![The client's side of the flow](/case-studies/renmo/flow-client-application.png)

## Why the Handoffs Are the Hard Part

Each app is a reasonable product on its own. The difficulty is that they share one application:

- **Shared state across apps.** When the client submits a document, the admin has to see it. When the admin schedules a visit, the officer has to see it. Every step one person takes has to show up correctly for the next person, in a different app.
- **Role-based views.** The client, the admin and the officer look at the same application and should each see only their part of it, with the actions that belong to them.
- **The unhappy paths.** An application can be rejected at any step, sent back for more documents, or stall when nobody acts on it. Each of those has to leave every app in a state that makes sense.

## Super Admin, Seen Through the Flow

Super Admin is an internal tool, so nobody outside Renmo will ever log into it. In this flow it's the middle of the story: it's where an application is reviewed, where the field visit is scheduled, and where the final decision is made.

It's also the biggest of the three apps: five departments, six user roles and 270+ page and component files, each a workflow someone at Renmo uses every day.

![Super Admin, where the admin reviews and schedules](/case-studies/renmo/flow-admin-review.png)

![Scheduling the verification officer's route](/case-studies/renmo/flow-route-planner.png)

![The officer's day, with the next visit up](/case-studies/renmo/flow-officer-today.png)

The patterns that keep it workable are covered in the Super Admin folder: one role config that drives every sidebar and route guard, and a shared table pattern for every queue.

## Testing It With an Agent That Plays Every Role

Testing this flow by hand means logging in and out as four different people across three apps, and doing it again after every fix. So I pointed a browser agent at it and had it play each role in turn: fill in the application as the client, review and schedule as the admin, complete the visit as the officer, then sign off as the admin.

It found bugs and broken handoffs (places where one person's action never reached the next person) and listed them. We worked through the list together, and I re-ran the flow until it went through end to end.

Once the flow was clean, the agent had just used every screen as every role, so I had it write the user manual from that run.

> The agent wasn't writing the code. It was being the user, four times over, and it never got tired of logging in again.

## Watch the Agent Run

The agent plays the client, the admin and the officer on one application, with test data. Sped up 1.6×.

![The agent playing the client, the admin and the officer on one application, with test data](/case-studies/renmo/agent-run.mp4)

## What I Owned

As Tech Lead I set how the frontends are built and how they hand off to each other, reviewed the team's work against that standard, and drove the end-to-end testing that made sure an application actually gets from "apply" to "approved".

## What It Changed

The apps at either end of this flow moved the numbers the team watches. Work on Renmo Client's navigation, car financing and income updates contributed to about a 35% rise in user retention. The rebuilt Super Admin dashboard cut the time it takes to reach a decision by about 40%, and reporting delays by about 50%. Those are the team's estimates, not controlled tests.
