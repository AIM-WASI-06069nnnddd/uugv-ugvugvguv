# Biddit+

A hackathon prototype that makes course bidding at HSG smarter. It builds on the idea of
Biddit, the student course-planning tool.

## Features
- **Smart search:** type what you want in plain words ("finance, no Friday, under 6 ECTS")
  and the page shows which filters it understood.
- **Bid advisor:** estimates your chance of getting each course from its past prices,
  warns about time clashes and over-budget bids, and "Suggest best bids" spreads your points
  to get the most courses. Star a course (⭐) to mark it as a must-have.
- **Plan with friends:** copy a share link (bids are optional) and add friends' links to
  see which courses you have in common. No server or login needed.

## Files
- `index.html`: page structure
- `style.css`: design
- `data.js`: **sample** courses and past prices (made up, not official HSG data)
- `app.js`: search, bid advisor and sharing logic

## Running it
It's a plain static site: open `index.html`, or deploy the repo on Vercel with no settings.
