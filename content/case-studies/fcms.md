## Fuel Now, Pay Tomorrow

A taxi or trotro driver in Ghana starts the day needing fuel and ends it with the day's takings. FuelCredit closes that gap: the driver gets a fuel code, fills up at a partner station, and pays it back by MoMo within a day.

I built it at Duly Technologies for AD-Viesta Consultancy, which lends the fuel, starting in September 2026. It runs on USSD for the drivers, a web page for station attendants, and a portal for the office. Underneath is one NestJS API with one ledger.

![The office's view of the network: what drivers owe, how late, and the money moving each day](/case-studies/fcms/fcms-overview.png)

## Who Holds the Phone

The plan I started from was a mobile app with three modes (driver, station and office), QR codes at the pump, and USSD only as an offline fallback. I scaffolded it and spent the first weeks building the Flutter app.

Then I looked at who the drivers are. Most carry a cheap Tecno or a feature phone, and they already live in USSD menus like `*170#` for MoMo. An app they have to download, store and keep updated would shut most of them out.

So in October I turned it around: **USSD became the product**. Asking for fuel, paying, checking a balance, changing a PIN and asking for a higher limit all work from any phone, over USSD and SMS. The app had only ever run on a fake API, so switching cost nothing real.

```
FuelCredit
1. Request fuel
2. Make payment
3. Fuel code
4. Limit increase
5. Amount owed
6. Score
7. Change PIN
8. Request fuel increase
```

That menu fits on one 160-character screen, which is all USSD gives you. Every label is as short as it can be while still saying what it does.

I wrote down three things that would count as failures even if everything worked:

- Anything a driver can **only** do on a smartphone. The web app may add views, never abilities.
- A driver web page heavy enough that the data cost puts people off.
- A fuel code that someone could guess.

## The One Step That Needs a Camera

Signup is the exception. Before anyone gets credit, NIA has to confirm they're the person on their Ghana Card, and that takes a photo. My first design had attendants take the photo on the station's phone. Drivers then had to visit a station before they could even finish signing up, so I moved it to the driver: they sign up once on the web, and NIA compares their selfie with the card.

![Driver signup: the Ghana Card first, then a selfie NIA checks against it](/case-studies/fcms/signup.png)

NIA charges for every check, so the API caps them at 5 per card per hour, plus 60 an hour across signups that haven't yet proven they own a phone. Someone trying card after card can't run up the bill.

## Money on Four Channels

The same driver can ask for fuel on USSD, pay from the web, get auto-debited by Hubtel overnight, and redeem the code at a station. That's four channels changing one balance, and the business has two sets of books: what drivers owe the company, and what the company owes the stations.

Three rules keep it straight:

- **Money is whole pesewas.** Never floats. The shared money helpers refuse anything that isn't an integer.
- **Every money event posts one balanced double-entry batch.** That covers each fuel code, redemption, repayment, late charge and cashback, all inside the same database transaction as the change itself. Nothing else writes to the ledger, and a batch whose debits and credits don't match throws.
- **A fuel code holds its money when it's issued.** The amount is reserved against the driver's limit straight away and released if the code expires, so two requests at once can't spend the same headroom.

![One driver: their credit score, what moves it, what they owe and their rewards](/case-studies/fcms/driver.png)

At the pump, the attendant enters the driver's phone number, checks their face against their photo, and only then types the code. A station that gets too many codes wrong in 15 minutes is locked out for a while, so guessing codes doesn't pay.

![At the station: find the driver, check it's them, then take the code](/case-studies/fcms/station.png)

## Rules That Kept Changing

Lending rules are business decisions, and the business changed its mind as it learned. Some of the turns:

- At first a driver's credit score raised their limit on its own. That became **limit requests**: the driver asks, and someone in the office decides.
- Automatic MoMo debit started as a non-goal. By late November it was required: no auto-debit, no fuel code. It now runs through Hubtel's direct debit, and fuel waits until Hubtel confirms the driver approved it.
- Commercial drivers fuel the same amount every working day, so they stopped being asked: a fresh code for their daily fuel came as soon as they'd paid in full. Since December, every driver gets their next code that way.

Each of those was a change in one place, because every channel goes through the same API and ledger. The USSD menu, the web app and the portal never hold rules of their own.

![Settings: the office tunes scoring, rewards and repayment rules without a deploy](/case-studies/fcms/settings.png)

The numbers that kept moving went to **Settings**, so the office can change them without me: the repayment window, the grace period, scoring weights, cashback, and how many times auto-debit retries.

## Testing Something You Dial

You can't click through a USSD menu in a browser, so I built tools to stand in for the phone network:

- **A script that plays Hubtel.** `ussd.sh` runs a session in the terminal, one menu at a time, exactly as a handset sees it.
- **An SMS log.** Without Hubtel credentials no text goes out, and `sms.sh` shows what would have been sent: login codes, fuel codes and reminders.
- **Fakes that production refuses.** Locally, NIA, the MoMo mandate and Pay now can be faked, and production refuses all three.
- **Networks on a simulated clock.** One script builds 30 drivers covering every signup stage, late payment and reward, playing 110 days through the real services. Another builds 3,000 drivers to check the long lists.
- **Integration suites that protect real data.** They drive full driver, station and USSD flows against MySQL, and refuse to run on any database whose name doesn't contain `test`.

![All stations: fuel redeemed by day and hour, and each station's share](/case-studies/fcms/stations.png)

## What We Shipped

- **Fuel on credit from any phone:** ask, pay and check over USSD, with codes and reminders by SMS
- **Identity checked by NIA before any credit**, with the cost of checks capped
- **MoMo repayment and auto-debit** through Hubtel
- **One double-entry ledger** behind USSD, the web, the stations and the office
- **A portal for the office and the stations:** signups, drivers, repayments, late charges and settings
- **Station funds, paid ahead:** each fill comes off what the office has paid that station, and fuel the funds can't cover is refused
- **Its own name and look:** FuelCredit, with a fuel drop that curves into a c for credit and an amber coin above it
- **Online at [fuelcredit.app](https://fuelcredit.app) since December 2026**, on Azure and MySQL

## Looking Back

Two things I'd do differently.

I spent the first weeks on a mobile app before asking what phones the drivers carry. The answer changed the whole product. Now the first question on anything I build is what device the user has in their hand, before I pick a framework.

The 30-driver network was my best tool for checking the portal by hand, but it only runs when I run it. When the credit rules tightened in December, it fell behind, and nothing told me. Scenario scripts like that belong in CI next to the tests, so a rule change that breaks the story fails the build.

> The product wasn't the app. It was the menu on a phone the drivers already had.
