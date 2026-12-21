# Website statistics — visits, searches, and newsletters

We keep three kinds of statistics about the website. All are free, all run on
our Cloudflare account, and none of them tracks who anybody is. There are no
cookies, so the site does not need a cookie banner.

This document explains what each one tells us, where to look, and what to do
if something stops working. Nothing here involves editing the website's code.

---

## 1. Visits: Cloudflare Web Analytics

This counts how many people visit, which pages they read, where they came
from (Google, Facebook, the library's website, our newsletter email), what
country and city they are in, and whether they use a phone or a computer.

**What it does not count:** unique visitors. Cloudflare leaves that number
out on purpose, because counting individual people means following them
with a cookie or their internet address. "Visits" is the closest honest
figure: a visit starts each time someone arrives from another website or a
link, and can include several pages. Once the real domain is on Cloudflare,
the domain's own traffic page also shows a "unique visitors" number, but it
counts internet addresses and includes search engines and other robots, so
it runs well above the number of real people.

It also cannot see newsletter downloads, because the counter runs inside web
pages and a PDF is not a web page. Section 3 covers those.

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

The same password opens the newsletter counts in section 3, which are on
the same report page.

The password is kept in the Cloudflare dashboard, not in any file:
Compute → Workers → **mvha-website** → Settings → Variables and Secrets →
**SEARCH_REPORT_PASSWORD**. Anyone who can sign in to our Cloudflare account
can change it, but nobody can read it there: once a secret is saved,
Cloudflare hides it for good. So keep a copy somewhere safe, and note in the
accounts register where it is. If everyone forgets it, set a new one.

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

---

## 3. Newsletters: how often each issue is opened

Every time someone opens a newsletter PDF, we add one to a count for that
issue for that month. Nothing about who opened it is kept.

**Where to look:** the bottom of the same report page, **/search-report**,
under "Newsletter issues opened." Pick a month at the top. Each issue is
listed by the name the Newsletters page uses, most-opened first.

**What counts as one opening.** The numbers are meant to be close to real
readers, not exact:

- Search engines such as Google fetch PDFs too. Anything that names itself
  as a robot, or does not say it is a web browser, is left out.
- A PDF viewer often downloads a file in several pieces. Only the first
  piece counts, so one reading counts once.
- Someone who opens the same issue twice counts twice. There is no way to
  tell that it was the same person without tracking them, which we do not do.

**Where the counts are kept:** in the same **mvha-search-log** database, in
a second table called `newsletter_opens`: one line per issue per month.

Counting began when this was added in December 2026. There are no earlier
figures from the new site.
