# Taking payments — donations and membership dues

The Donate and Membership pages hand visitors over to **Zeffy** to pay.
Nobody types a card number on our website, and no card number is ever sent to
us by email.

This document explains how that works, how our two Zeffy forms are set up,
and how to connect them to the website. It is written for somebody who has
never used Zeffy. Nothing here involves editing the website's code.

---

## How it works

Zeffy is a payment service built for nonprofits. We have two forms on it:

| Form | What it takes |
| --- | --- |
| **Membership** | Household ($30 a year) and Lifetime ($300 once) |
| **Donation** | A one-off gift of any amount |

Each form has its own web address on zeffy.com. The buttons on our Donate and
Membership pages simply point at those addresses. That is the whole
arrangement:

- **Nothing secret lives on our website.** The form addresses are meant to be
  public. There is no password or key anywhere in our files.
- **Card details never touch us.** They are typed on Zeffy's page. People can
  also pay with Apple Pay, Google Pay, or a bank transfer.
- **There is no code to maintain.** Prices, questions, and wording are all
  changed on Zeffy's own website, without touching ours.
- **Receipts are automatic.** Zeffy emails a tax receipt as soon as a payment
  goes through.

### What it costs

Zeffy charges us nothing, not even card fees. It pays for itself by asking
each person at checkout for an optional tip to Zeffy. The tip is filled in
for them, and they can lower it or change it to $0. The tip goes to Zeffy,
never to us. Both of our pages carry a short note saying so, because members
should not be surprised by it.

---

## Who can sign in

The Treasurer owns the Zeffy account. Several other officers have full access,
each with **their own login and their own phone** for the security code.
Nobody shares a password.

When the Treasurer changes, ownership moves to the new Treasurer **before**
the old one steps down. In Zeffy that is Settings → Manage users → the three
dots next to the new Treasurer's name → **Make admin**. Only the current owner
can do this.

This matters. Our old Stripe account had a single owner who could no longer
sign in, and nobody else could change anything on it. Every arrangement in
this section exists so that never happens again.

Other people can be given just the parts they need. For example, someone who
runs events can have events only, without seeing bank details.

---

## Who looks after what

| Matter | Who |
| --- | --- |
| Membership communications and renewals | Membership Chair |
| Questions about payments, refunds, and receipts | Treasurer |
| The Zeffy account itself and who can sign in | Treasurer |

---

## The membership form

One form offers both levels.

- **Household, $30.** Set to renew **yearly on a specific date: December 31.**
  Everyone's membership ends on the same day, which makes the list easy to
  keep.
- **Lifetime, $300.** No expiration. Covers one person, not a household.

**Joining late in the year.** Zeffy carries a new member over to the
following year if they join within three months of the end date. So anyone
who joins on or after **October 1** is a member through December 31 of the
next year. This is a fixed Zeffy rule; it cannot be moved to another date.
(The old rule was July 1. The board accepted October 1 in December 2026.)

**Automatic renewal is offered** on Household. Zeffy ticks it for the member,
and they can untick it. Anyone who renews automatically is charged $30 each
December 31 until they cancel. Zeffy emails every member a reminder 30 days
before their membership ends, whether or not they renew automatically.

**The form does not ask for an extra donation**, and it does not point people
to the Donate page. That was the board's choice.

**What the form asks**, copied from the old website's form:

- Whether this is a new membership, a renewal, or an upgrade to Lifetime
- Names of other household members (asked for Household only)
- Newsletter preference: digital, print, both, or none
- Interest in volunteering or serving on the board
- Phone number (optional)

Name, email, and mailing address are collected by Zeffy anyway.

**The paper form.** People who pay by check print a PDF with the same
questions, linked from the Membership page. It is
`assets/documents/MVHA-Membership-Form.pdf`. If a price or a question changes
on Zeffy, change the PDF too, and keep the same file name so the link still
works.

**Notifications.** The Membership Chair gets an email for every new
membership. Anyone else can be added later, under the form's settings →
Advanced settings → Manage collaborators.

**Current members.** Members who joined before Zeffy are not in it, so Zeffy
cannot remind them. For the first year, they are invited to renew on the
Zeffy form. After that, Zeffy sends the reminders.

---

## The donation form

- **Any amount**, chosen by the donor.
- **One-off gifts only.** The board decided not to offer monthly giving.
- An optional **"Reason for donation"** box, as on the old website.

---

## Connecting the forms to the website

Do this once each form is finished and tested.

1. In Zeffy, open **Campaigns**, find the form, and choose **Share**. Copy its
   web address. It starts with `https://www.zeffy.com/`.
2. Sign in to the editing panel at `/admin`.
3. Open **Payment links**, then **Zeffy form links**.
4. Paste the donation form's address into **Donation form**, and the
   membership form's address into **Membership form**.
5. Click **Publish**. The website updates in a minute or two.

Each box can be filled in on its own. While a box is empty, that page shows
"please send a check" wording instead of a button, so nothing on the site ever
points nowhere.

Both membership buttons, "Join or renew" and "Join for life", lead to the same
form. The member chooses Household or Lifetime there.

The addresses are kept in `data/payments.json`, if you would rather edit the
file directly.

---

## Testing

Before connecting a form to the website:

1. Open the form's address on a phone and on a computer.
2. Go through checkout with a real card for a small amount. A $1 donation is
   enough.
3. Check the receipt email, and check that the notification arrived.
4. Note how the optional tip looks, so you can answer questions about it.
5. Refund the test payment in Zeffy.

---

## Checks by mail

Both pages also offer paying by check. Checks are payable to **Mountain View
Historical Association**, which is the name on the bank account, and go to
P.O. Box 252, Mountain View, CA 94042. (Our legal name is Mountain View
Pioneer & Historical Association.)

---

## The old Stripe account

The old website took payments through Stripe. That account's only owner is a
former volunteer who can no longer sign in, so nobody can change anything on
it.

In December 2026, one member still had a yearly automatic renewal on it. The
Membership Chair is contacting them to move to Zeffy. Their Stripe renewal has
to be cancelled when they move, or they will be charged twice.

Once no automatic payments remain, the Stripe account can be left alone. Our
website no longer uses it.
