# RadAcad Foundation website: house rules

This repository is the public website for the RadAcad Foundation, radacadfoundation.org.
Staff edit it by asking Claude. Read this whole file before changing anything.

## How the site works

- It is a Jekyll site. GitHub Pages builds it a minute or two after a change is pushed to `main`.
- `_config.yml` holds the email, phone, address, EIN, donation link, and PDF links. Change them there, never inside a page.
- `_data/giving.yml` holds the giving total, goal, and gift amounts. The site does the math.
- The pages are `index.html`, `apply.html`, and `donate.html`.

## Updating the giving total

1. Get the total from the Foundation's Stripe account, not the Teton Tutors account. Use successful charges since January 1 of the fund's year, minus refunds. Put it in `online_gifts`.
2. Checks, Old Bill's, and event payments made outside Stripe go in `other_gifts`. Ask Garrett for this number. Never count a gift in both.
3. For auction and art sales, count only what the Foundation keeps. Leave out the 3% card fee and the artist's share. Count an invoice only after it is paid.
4. Garrett set the 2026 total at $37,460 on December 22, 2026. It counts the Old Bill's check as an even $7,000. Use exact numbers for 2027.
5. Only totals belong here. Never add donor names or individual gifts.

The donation link in Stripe takes one-time gifts only, so the site does not offer monthly giving. Add it back only after there is a monthly link.

## Rules

1. This repository is public. Never commit applications, income documents, donor lists, passwords, or keys.
2. Never rename a page file, change a `permalink`, or rename the PDFs.
3. Every page needs a `title` and a `description` under 160 characters.
4. Links between pages start with `{{ site.baseurl }}/`. Every image needs `alt` text.
5. The scholarship rules on the site must match the two application PDFs. If one changes, change both.
6. Change only what was asked.

## Scholarship facts

- Need-based: 20% off membership below 80% of Teton County MFI, and 10% off between 80% and 120%. There is no committee review for these two.
- Additional aid is decided by the committee. It can go toward membership, classes, one-on-one, or online school.
- JHSC merit: 50% for first place and 25% for second, in middle and high school divisions. It applies to membership only.
- The two can be combined with each other and with Wyoming ESA funds.
- The Foundation does not fund camps or clubs.

## Voice

The site should sound like Garrett wrote it. A parent should believe he did.

- Use short sentences, plain language, and contractions.
- Use complete sentences, even in headings. Never use dashes as punctuation.
- Don't use corporate words (leverage, facilitate, stakeholders) or hype (amazing, life-changing, transformative).
- Never call RadAcad a "microschool." It is a student co-working and learning community.

## Before launch

The live site stays on Squarespace until all of these are done.

1. Put both PDFs in the `s` folder with their exact names, and change `pdf_base` to `/s`.
2. Deploy the application script and fill in `google_script_url`. Send a test application.
3. Change `baseurl` to `""`, add a `CNAME` file containing `radacadfoundation.org`, and point the domain at GitHub. Don't touch the Google email (MX) records.
