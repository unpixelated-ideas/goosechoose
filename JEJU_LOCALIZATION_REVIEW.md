# Jeju localization review

The original Jeju draft covers interface strings, dynamic messages, accessibility labels, privacy and terms, release notes, Markdown output, and metadata. A fluent Jeju speaker or linguist has yet to review it. The legal localization also needs a meaning-preservation review against the existing English text.

## Review queue

| Area | Strings or sections | Review needed |
| --- | --- | --- |
| Voice and spelling | `welcomeQuestion`, `decisionPrompt`, `confirmClear`, `randomHeading`, `blackjackReady` | Check polite question endings and the consistency of speech levels across actions, questions, and status messages. Check the choice of `봅서` versus `줍서` in context. |
| Decision vocabulary | `modeDefault`, `neutral`, `stronglyNay`, `stronglyYay`, `customPoints`, `leaningHint` | Verify that the action framing with `ᄒᆞ자` and `말자` conveys both yes/no decisions and the strength of a score. Check custom labels with diverse user-supplied text. |
| Technical vocabulary | `chooseJokerHelp`, `blackjackTieFirst`, `rank`, `suit`, `loadMarkdownInvalid`, `welcomeAppearanceLabel` | Check terminology, word order, and whether paraphrases read naturally. |
| Spelling and grammar | `welcomeStep2Body`, `welcomeIntro`, `slotSuggestionLabel`, `range`, `lockedNotice` | Check conjoining-jamo spelling, particles, contraction, spacing, and endings next to interpolated values. |
| Privacy, terms, and history | `legal` and `updates` in `app/translations/jje.json` | Check idiom and fidelity across every paragraph and release note, especially warranty, limits of liability, and governing law. |
| Short labels and spoken access | `brandHome`, `appActions`, `decisionSpectrum`, score and move controls | Check short labels in context. Actual pronunciation depends on the device and available voices. |

## Research references

- The Jeju Studies Research Center's [orthographic and pronunciation survey](https://jeju.go.kr/jedu/map/jeju.htm?act=view&seq=88) and [oral archive transcription notes](https://jeju.go.kr/jedu/map/jeju.htm?act=view&seq=434) informed modern spelling, conjoining jamo, and variable forms.
- The provincial [제주어왓 dictionary](https://www.jeju.go.kr/jejueo/dictionary/search.htm) and [페우다 vocabulary program](https://www.jeju.go.kr/jedu/data/card.htm?page=18&seq=1535010) provided vocabulary context.
- Soung-U. Sebastian Kim's [Finiteness in Jejuan Adverbial Clauses](https://eprints.soas.ac.uk/30889/1/4617_Kim.pdf) provides grammar and register context.

The reference works were consulted for research. Their definitions, example texts, and datasets are outside the distribution. The welcome greeting came from the project brief.

## Locale and runtime behavior

- `jje` is the route, preference, and document language. The script is Hangul and the document is left-to-right. Dates in the release log use the `ko-KR` calendar formatter for shared numeric year, month, and day conventions. Scores keep the existing signed integers. The app has no relative-time UI, localized sorting, or plural-category rules.
- The Markdown filename uses Unicode grapheme segmentation if supported. Older engines keep consecutive conjoining jamo and tone marks together. Markdown content and embedded state preserve the original input sequences.
- Feedback opens the existing default English survey. The repository has no Jeju survey endpoint. Native file chooser UI and screen-reader voice selection are controlled by the browser or OS.
- The app's existing shared localization script contains the Jeju copy without adding a network request. The font loads for Jeju or when historical jamo occur in another language. The static files remain usable from a local checkout without a CDN. The project has no service worker.
