# Portfolio analytics

## Activate and verify

Collection is off while `site` in [analytics.js](docs/javascripts/analytics.js) is empty. Use only the public code from a manually registered [hosted account](https://www.goatcounter.com/signup) for posechain.github.io. Keep dashboard access private. Review data collection settings, keep campaigns, referrers and visitor estimates enabled, and disable unnecessary dimensions. The script uses the [documented count endpoint](https://www.goatcounter.com/help/pixel) directly. Do not add count.js alongside it.

1. Set the code, review the source diff and merge. A main branch change alone does not establish deployment. The previous gh-pages commit records MkDocs 1.6.1 deployment. In the configured publishing checkout, verify the full encryption setup, build with `python -m mkdocs build`, confirm protected content remains encrypted and out of search, then use `python -m mkdocs gh-deploy` from the updated main branch. Never publish a public-only test build or manually edit generated HTML.
2. In a clean browser profile with blocking disabled for QA, inspect Network for one /count on the home page and per new public page. Test [campaign A](https://posechain.github.io/?utm_campaign=qa7k2m9p&utm_source=resume) and [campaign B](https://posechain.github.io/?utm_campaign=qa4t8w2z&utm_source=resume). Expect p=/ and distinct q values. Check Campaigns for both codes and source resume. Confirm the dashboard is inaccessible while signed out. Record first confirmed receipt in Eastern time privately. Until then collection is unverified.
3. For routine browsing open [opt out](https://posechain.github.io/?analytics=off) once per browser profile after deployment. Confirm no /count after navigating. Clearing site storage resets this choice. For temporary QA use a fresh profile or remove the skipgc local storage key and reopen the clean homepage. Opt out again afterward.
4. To stop collection clear the site code and redeploy. To remove it completely revert the integration in source and redeploy with the same encryption checks.

## Read the dashboard

Open https://YOURCODE.goatcounter.com/ with the registered code. Use the date selector for the last 7 or 30 days, or select the equivalent custom range. Compare pageviews and estimated visitors in Pages, referring domains in Referrers and codes by source in Campaigns. Keep untagged views in totals. Only selected public referrers are forwarded. Missing referrers can include filtered visits. Compare codes over the same dates. Forwarding, repeats, scanners and blockers affect counts. A campaign hit does not identify a person or establish later project views.

For each new distribution privately reserve an unused random eight-character lowercase alphanumeric code. Use the QA link format with that code and one source from resume, email, linkedin or portfolio. Keep the two QA codes reserved. Check the actual link destination in both editable and exported documents before use.

Events record PDF link clicks by type and contact clicks by channel. They do not confirm a download or message. Native controlled videos count once per element after user input and playback, labeled by page and position. Autoplay and embedded players are excluded. Reordering videos changes the position label. No public project player was found during setup.

Only explicitly listed production routes with a matching canonical URL are eligible. Protected pages, unknown paths, 404s, frames, previews, local builds and browsers without accessible local storage are excluded. Review this list before changing protection or adding pages. Navigation currently uses full loads. Revisit counting if Material instant navigation is enabled.
