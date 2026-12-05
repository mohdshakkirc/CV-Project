# SIP CV Point Studio

A web tool that helps IIM Udaipur MBA students write single-line CV points for the
Summer Internship Process: write, fit, polish and defend the points on their one CV.

- **No AI API.** Every check and suggestion is plain code and fixed rules.
- **No backend.** Work is saved in the browser's `localStorage`, so a refresh loses nothing.
- **Private.** CV text never leaves the browser. The hosting config also sends a security
  header (`connect-src 'none'`) that stops the page from making any network request.
  The one exception is **voice typing**: the page sends nothing, but in Chrome and Edge the
  *browser's own* speech service sends the recorded audio to Google or Microsoft to turn it
  into text. The tool tells the student this and asks once before the microphone is first used.
  Likewise, **Copy prompt** only copies text to the clipboard; the story reaches ChatGPT or
  Claude only if the student pastes it there.

Built with React + Vite + Tailwind CSS. Tests use Vitest.

## Status

| Phase | Feature | Status |
| --- | --- | --- |
| 1 | Template Settings, Line Fitter, saved points, export | Done |
| 2 | Quality Checker | Done |
| 3 | Point Builder (with voice input) | Done |
| 4 | Interview Prep | Done |
| 5 | Copy-prompt button | Done |

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install        # once, to download the libraries
npm run dev        # starts the app at http://localhost:5173
npm test           # runs the tests once
npm run build      # makes the production version in /dist
npm run preview    # serves /dist at http://localhost:4173, with the same security header as Firebase
```

Use Chrome or Edge for the most accurate measurements. Safari hides many installed fonts
from websites, so the tool may warn that your CV font is missing.

## How the measuring works

1. The browser's canvas `measureText` gives the real width of a point in the chosen font and
   size, in CSS pixels (96 px = 1 inch). Kerning is switched off to match MS Word's default.
2. The maximum width is either the usable line width minus the bullet indent, or (better)
   the measured width of a bullet that exactly fills one line in the student's real CV.
   That is the **Calibrate** step: it removes the small difference between how the browser
   and MS Word lay out text.
3. A point is **too long** above the maximum, **too short** below the "minimum line fill"
   percentage, and **fits** in between. Character and word counts are a second check.

## Edit the word lists

All word lists live in `src/data/`. Each file has instructions at the top. You do not need
to touch any logic to change them.

| File | What it holds |
| --- | --- |
| `powerVerbs.js` | Action verbs grouped by category (Leadership, Analysis, Improvement, ...). Past tense, Indian English. |
| `shorterWords.js` | Long word or phrase → shorter replacement (`'utilised': 'used'`). `''` deletes a filler word. |
| `shortForms.js` | Symbols and short forms (`and` → `&`, `20 percent` → `20%`, `crore` → `Cr`, `KPIs`). |
| `articleRules.js` | When the tool must *not* remove "the / a / an" (`twice a week`, `a few`, `state of the art`). |
| `fillTips.js` | Reminders shown when a point is too short. |
| `weakPhrases.js` | Weak phrases the Quality Checker flags (`responsible for`, `helped`, `worked on`), each with a tip. |
| `interviewRules.js` | The interview question rule bank. Each rule says when it applies (a figure, an opening verb, a verb category, a keyword, a tool, or always) and lists its questions. Instructions are at the top of the file. |
| `tools.js` | Tools and platforms (Excel, Power BI, Figma, SAP…) that trigger "Why did you choose it?". Case-sensitive. |
| `checkerRules.js` | Number words (`doubled`, `two`), weak opening words, irregular verbs (`led` → `lead`) and the word lists that keep the mixed-tense check from flagging nouns. |
| `fonts.js` | Fonts offered in the font box, and free fonts with identical widths to Office fonts. |

After editing, run `npm test`. The tests catch common mistakes, such as a "shorter" word
that is actually longer, a capital letter where lower case is expected, or a new verb like
"Sold" that does not end in "ed" and so needs an entry in `irregularPast` in `checkerRules.js`.

## How the Point Builder writes versions

It only rearranges the student's own words and adds small joining words. It never adds a
number. If the number box is empty, it asks for a real figure instead.

| Box | What the code does |
| --- | --- |
| Action verb | Used as typed. For "result first", turned into its -ing form (Led → leading). |
| What did you do? | Placed after the verb. A leading "The / A / An" is lower-cased. |
| Platform or tool | "using" is added in front, unless the student starts with in / on / with / via. |
| Number or metric | Joined with a small word unless one is there: "18%" → "by 18%", "18% to 25%" → "from 18% to 25%", "INR 2 lakh" → "worth INR 2 lakh", "3 months" → "in 3 months", "40 stores" → "for 40 stores". |
| Result or impact | If it starts with a verb ("cut drop-offs"), three versions: "…, cutting drop-offs by 18%", "… and cut drop-offs by 18%", and "Cut drop-offs by 18% by leading …". Otherwise two: "…, resulting in …" and "…, with …". |

The patterns are in `buildVersions()` in `src/lib/builder.js`.

## Copy prompt for ChatGPT / Claude

In the Point Builder, choose **With ChatGPT or Claude**:

1. Type or speak the full story in one box.
2. **Copy prompt** builds a prompt with the story and these rules: the character range (and
   word range, if set) from the Template tab, one line only, start with a strong past-tense
   verb, use only numbers from the story, ask questions if a number is missing, show the
   result, Indian English, and 3 options per point. It also lists verbs that already start
   saved points, so the AI avoids repeating them. "See the prompt" shows the full text.
3. Paste the AI's whole reply back. The code picks out the options (it copes with numbered or
   bulleted lists, bold text, quotes, "Option 1:" labels and "(96 characters)" notes, and skips
   headings, questions and chat) and checks each one:
   - **line fit**, with the same measurement as the Line Fitter;
   - **invented numbers**: any number in an option that is not in the story is flagged;
   - action verb and tense, missing number, weak phrases.
4. Save an option, fine-tune it in the Line Fitter, or send all options to Quality Check.

The prompt wording is in `buildPrompt()` in `src/lib/prompt.js`.

## How Interview Prep picks questions

Questions come only from `src/data/interviewRules.js`, in the order the rules are listed:

1. **Your numbers.** Every figure is found and labelled: percent (`18%`), multiplier (`3x`),
   money (`INR 2.4 lakh`), time (`3 months`), rank (`2nd`, `top 5`) or count (`40 stores`).
   Each kind has its own questions, e.g. "How did you measure the 18%?" and "What was the
   starting figure?". Every figure also gets a **Keep proof for this** tag in the point.
2. **Your role.** From the opening verb: Led / Managed / Headed… get team-size and
   disagreement questions; other verb categories get their own.
3. **Tools.** Any tool from `tools.js`: "Why did you choose Power BI?"
4. **The work itself.** Keywords such as dashboard, model, survey, vendor, campaign, event.
5. **General.** Exact role, biggest challenge, what you would do differently.

Answers save automatically in the browser and stay attached when a point is edited. If an
edit makes a question disappear (for example, a tool is removed), its answer is kept under
"Earlier answers" for that point. **Download Q&A** gives a plain-text revision sheet.

## What the Quality Checker flags

| Check | Severity | How it decides |
| --- | --- | --- |
| No action verb at the start | Problem | First word is not a known verb, or is a weak opener such as "Responsible" or "Worked". An unknown word ending in "-ed" gets only a note. |
| No number | Warning | No digit and no number word ("two", "doubled", "first"). |
| Weak phrase | Warning | Any phrase from `weakPhrases.js`. |
| Verb repeated | Warning | The opening verb appears anywhere in another point. Suggests unused verbs from the same category. |
| Mixed tense | Warning | Opens with an "-ing" word; opens in a different tense from most points; or a second verb after "and" / "&" / "," is in a different tense ("Led a team and manage the budget"). |
| Does not fit | Problem (too long) or Note (too short) | Same width measurement as the Line Fitter. |

Summary tiles and "No problems" count only Problems and Warnings, not Notes.

## Project layout

```
src/
  App.jsx                 tabs, shared state, works out the line limits
  components/             one file per screen or widget
    TemplateSettings.jsx  font, size, line width, targets, calibration
    PointBuilder.jsx      switch between the guided form and the ChatGPT / Claude helper
    AiAssist.jsx          story box, Copy prompt button, paste-back box with checks
    VerbPicker.jsx        searchable verb box, grouped by category
    VoiceField.jsx        text box with a microphone button
    MicButton.jsx         voice typing (Web Speech API, en-IN); hidden if unsupported
    LineFitter.jsx        the point editor with live fit, fixes and undo
    FitMeter.jsx          status badge, fill bar, character and word counts
    LinePreview.jsx       real-size preview with the line's right edge marked
    SuggestionPanel.jsx   the a) b) c) d) fixes, each with its width effect
    PointsList.jsx        saved points, reorder, copy all, download .txt
    QualityChecker.jsx    checks the whole CV: summary, filters, one report per point
    PointReport.jsx       one point's issues, with problem words coloured
    InterviewPrep.jsx     questions per point, saved answers, "Keep proof for this" tags
  lib/                    plain logic, no screens (this is what the tests cover)
    measure.js            canvas measuring and the "is this font installed?" check
    fit.js                line limits and fits / too long / too short
    suggest.js            rule-based shorten and lengthen suggestions
    checker.js            the Quality Checker rules
    builder.js            Point Builder sentence patterns and verb forms (led -> leading)
    interview.js          finds figures in a point and builds its interview questions
    prompt.js             builds the AI prompt, reads the AI's answer back, checks each option
    speech.js             voice typing helpers and the privacy notice text
    verbs.js              recognises verbs and their tense (Managed / manage / managing)
    text.js               cleaning, counting and small text helpers
    units.js              cm / inch / pixel conversions
    storage.js            the localStorage hook
    settings.js           default template settings
  data/                   the editable word lists
```

## Deploy on Firebase Hosting

The live site is **https://sip-cv-point-studio.web.app** (Firebase project
`sip-cv-point-studio`, free Spark plan). The Firebase command-line tool is installed with
the project (`firebase-tools` in `devDependencies`), so no global install or admin rights
are needed.

**To publish a new version** after changing code or word lists:

```bash
npm run deploy
```

This runs the tests, builds `dist`, and uploads it. If a test fails, nothing is deployed.
The first time on a new computer, run `npm install` and then `npx firebase login`.

How it is set up:

- `.firebaserc` links this folder to the `sip-cv-point-studio` project.
- `firebase.json` publishes `dist` and sends the security header (`connect-src 'none'`).
- To roll back a bad release, open the Firebase console → Hosting → release history, and
  choose "Rollback" on the previous version.

**To deploy to a different Firebase project** (for example your own copy):

```bash
npx firebase login
npx firebase projects:create your-project-id
npx firebase use --add
npm run deploy
```

`firebase use --add` asks which project to use and updates `.firebaserc`. Do not run
`firebase init hosting` unless you mean to: if you do, answer **No** when asked to overwrite
`firebase.json` or `dist/index.html`.

Each student's points stay in their own browser. Clearing browser data, or switching to
another browser or device, starts them with an empty tool, so tell students to use
**Copy all** or **Download .txt** to keep a copy.
