# Nick's extensions

**Nick's picks**, the home page of the Chrome extensions by Nick Harder, served by GitHub Pages at
https://nickharder.github.io/Nick-s-extensions/.

- `extensions.json`: the words, colours and links of each card. Add a `store` address when a listing
  goes live; until then the card says "Coming soon to Chrome".
- `tools/page.html`: the page around the cards.
- `node tools/build.mjs`: writes `index.html` from the two. CI runs it with `--check`.
- `family/`: each extension's 15-second promo video, the video's poster and its icon, added with
  `tools/add-media.sh <id> <promo-video.mp4> <icon-128.png> [poster second]`. An extension with no
  video yet has a `sample` in `extensions.json` instead.

Each extension's privacy policy, Plot Armor's signed `daily.json` and the "Report a problem" page
stay where the store listings point, in
[plot-armor-site](https://github.com/NickHarder/plot-armor-site) at
`https://nickharder.github.io/plot-armor-site/`.
