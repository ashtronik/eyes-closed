# Eyes Closed

Try to buy a mug by listening, the way many blind people shop. Then run the same test on your own website and see what to fix.

**Live site:** https://eyesclosedtest.vercel.app

**The problem.** In February 2026, WebAIM checked the home pages of the top one million websites. 30.6% had buttons with no name, and 51% had form boxes with no label ([The WebAIM Million](https://webaim.org/projects/million/)). A screen reader just says "button". People who can see the page never notice.

## What it does

1. **Try it.** Two shops that look the same. One is built badly, one well. You buy a large blue mug with the shop hidden, by voice and keys.
2. **Watch.** An AI shopper gets the same job and hears only the words a screen reader would say.
3. **Fix it.** The five faults in the broken shop, with the code before and after.
4. **Your site.** A bookmark button that hides your own page, lets you use it by listening, then lists the faults and how to fix them.
5. **Records.** Every step the AI took.

## Run it

You need Node 22 or newer. There is nothing to install.

```bash
npm start            # opens on http://localhost:4191
npm run check        # all the automatic checks
```

To run the AI shopper, copy `.env.example` to `.env` and add a free Groq key and a Sentry DSN.

```bash
npm run agent -- rehearse        # no AI: tests the connection to Sentry
npm run agent -- broken fixed    # one real try in each shop, at most 25 AI calls each
npm run agent -- resend          # sends any trace Sentry did not get
npm run runs                     # puts the new runs on the site
```

## How the AI is traced

There is no Sentry package here. `agent/sentry.mjs` builds the spans and sends them to Sentry directly.

- One shopping trip is one trace: an `invoke_agent` span, with a `chat` span and an `execute_tool` span for each step (`agent/run.mjs`, `shopOnce`).
- **When the shop fails the shopper, the tool call is marked as an error**: `no_name`, `silence` or `not_found` (`fault` in `site/shop.js`). This is our choice. The key press itself worked, but the shop left out something the shopper needed. So the tool errors in Sentry are the shop's faults, and the tokens on those steps are what the bad design cost.
- If the AI presses something that is plain text, that is the AI's slip, and it is not counted against the shop.
- Every trace is saved on disk before it is sent, so a bad connection loses nothing.

## How we checked it

- The visitor's shop, the AI's shop and the playback all use one file, `site/shop.js`. Every saved run is pressed again, key by key, and must give the same words (`test/runs.test.mjs`).
- 200,000 random keys, wrong answers from the AI, dropped connections, and Sentry being down (`test/shop.test.mjs`, `test/agent.test.mjs`).
- Hostile code in the paste box, a page with the strictest safety rules, and pop-up windows, all in a real Chrome (`test/smoke/browser.test.mjs`).
- On December 23, 2026, we compared the checker with Chrome's own accessibility data on 14 live pages. After fixes, every nameless button, link, box and picture it reported matched, apart from one button drawn with an icon font. Chrome gives that one a name, but it is a symbol no voice can say. It missed one button.

## Limits

- An AI is not a blind person, and no blind person has tested this yet. Test with people who use screen readers.
- The checker finds common faults, not all of them. It does not look inside frames.
- The broken shop can be finished by luck. We never say it is impossible.
- Few AI tries have been made. The site shows the count of every finished try, good or bad. The first four had a limit of 19 steps. That was too few: one try in the fixed shop was stopped one key before placing the order. Later tries, in both shops, get 25.
- The practice-site result on the Watch page (`evidence/`) is weak. On the fixed version the AI finished 3 of 3 tries in 6 steps each. On the broken version none of 3 had finished after 12 or 13 steps, but those tries were cut off when our free AI calls ran out, so we can't say they never would have. Four earlier setups also failed on the fixed version.
- The bookmark button needs a computer. It was tested in Chromium, not in Safari or Firefox.

## Not built yet

- Testing a whole website in one go.
- Letting the AI shopper use a site other than the two practice shops.

MIT licence.
