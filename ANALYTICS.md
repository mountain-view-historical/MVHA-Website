# Website statistics — visits and searches

We keep two kinds of statistics about the website. Both are free, both run on
our Cloudflare account, and neither one tracks who anybody is. There are no
cookies, so the site does not need a cookie banner.

This document explains what each one tells us, where to look, and what to do
if something stops working. Nothing here involves editing the website's code.

---

## 1. Visits: Cloudflare Web Analytics

This counts how many people visit, which pages they read, where they came
from (Google, Facebook, the library's website, our newsletter email), what
country and city they are in, and whether they use a phone or a computer.

**Where to look:** sign in to the Cloudflare dashboard (the MVHA account),
press ⌘K (Ctrl+K on Windows), type **Web Analytics**, and open it.

**How it works:** every page of the site carries one line that loads
Cloudflare's counter. The line is added automatically when the site is built.
Its setting is `analyticsToken` near the top of `tools/build.js`. Empty it to
switch visit counting off.

**When the real domain moves to the new site:** check that visits to
mountainviewhistorical.org show up. If they do not, add that address as a
second site in Web Analytics.

---

## 2. Searches: the search report

The site has five search boxes: the main Search page, Photos, Newsletters,
Oral Histories, and the Collection Finding Aids. When someone stops typing
for two seconds, the site records the words they searched for and whether
anything was found. That is all it records. It never records who searched.

This matters for an archive. **The searches that found nothing are the
clearest list we will ever get of what people want and cannot find.** If a
dozen people a month search for a family name and find nothing, that tells
us what to scan, write up, or add to a finding aid next.

**Where to look:** go to **/search-report** on the website (for example
`https://mvha-website.mvha.workers.dev/search-report`). It asks for a user
name and password. Type anything as the user name; only the password
matters. Pick a month at the top of the page.

**Keep the report to the board and volunteers.** People sometimes search for
their own family's name. That is normal for a historical society, but it is
not something to publish.

### Who knows the password

The password is kept in the Cloudflare dashboard, not in any file:
Compute → Workers → **mvha-website** → Settings → Variables and Secrets →
**SEARCH_REPORT_PASSWORD**. Anyone who can sign in to our Cloudflare account
can see or change it.

To change it: edit that secret, save, then go to the Worker's **Deployments**
tab, click ⋯ on the newest version, and choose **Deploy**. Saving alone does
not put the change live.

### Where the counts are kept

In a small Cloudflare database called **mvha-search-log** (Storage &
databases → D1). It holds one line per word, per search box, per month, with
two numbers: how many times it was searched, and how many of those found
nothing. It never grows large.

The code that keeps the counts is `tools/worker.js`. It is the only piece of
server code the website has. Everything else is plain files.
