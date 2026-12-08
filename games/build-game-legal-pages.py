#!/usr/bin/env python3
"""Builds the shared legal pages for every MindKite Labs game: games/{privacy,terms,support}.html.

The bodies live in games/content/*.html (only the <main> content); this script wraps them in the
site header/footer. Older per-game URLs (games/<slug>/<page>.html) are still linked from store
listings, so each one is written as a redirect to the shared page and that game's section.
Run: python3 games/build-game-legal-pages.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITE = "https://mindkitelabs.com"

# Old slug -> anchor of that game on the shared pages.
LEGACY_SLUGS = {
    "midnight-inn": "midnight-inn",
    "x-puzzle": "puzzle-hideout",
}
PAGES = {
    "privacy": ("Privacy Policy", "How MindKite Labs games collect, use and protect player information."),
    "terms": ("Terms of Use", "The terms for playing MindKite Labs games."),
    "support": ("Support", "Help, account, purchase and data requests for MindKite Labs games."),
}

TEMPLATE = """<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} — MindKite Labs games</title>
  <meta name="description" content="{description}">
  <link rel="canonical" href="{site}/games/{page}.html">
  <meta name="theme-color" content="#051c2c">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600&display=swap">
  <link rel="stylesheet" href="/assets/base.css">
</head>
<body>
<header class="site-header scrolled">
  <nav class="wrap nav" aria-label="Main">
    <a class="brand" href="/en/" aria-label="MindKite Labs, home">
      <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#051c2c"/><path d="M16 4l8 9-8 15-8-15z" fill="#2251ff"/><path d="M16 4l8 9h-8z" fill="#00a9f4"/><path d="M16 4v24M8 13h16" stroke="#fff" stroke-width="1.2"/></svg>
      MindKite <span>Labs</span>
    </a>
    <a class="btn btn-primary" href="mailto:support@mindkitelabs.com">Contact</a>
  </nav>
</header>
<main class="wrap legal">
{body}
<p class="legal-nav"><a href="/games/privacy.html">Privacy Policy</a> · <a href="/games/terms.html">Terms of Use</a> · <a href="/games/support.html">Support</a></p>
</main>
<footer class="site-footer">
  <div class="wrap">
    <p><a href="/en/">MindKite Labs</a> · <a href="/en/privacy.html">Website privacy policy</a> · <a href="/en/terms.html">Website terms of use</a></p>
    <p class="footer-note">© 2026 MindKite Labs. Our games are published on the App Store and Google Play by An Tran (MindKite Labs).</p>
  </div>
</footer>
</body>
</html>
"""


REDIRECT = """<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{title} — MindKite Labs games</title>
  <link rel="canonical" href="{site}/games/{page}.html">
  <meta http-equiv="refresh" content="0; url=/games/{page}.html#{anchor}">
  <meta name="robots" content="noindex">
</head>
<body>
<p>This page moved to <a href="/games/{page}.html#{anchor}">{site}/games/{page}.html</a>.</p>
</body>
</html>
"""


def main() -> None:
    for page, (title, description) in PAGES.items():
        body = (ROOT / "content" / f"{page}.html").read_text(encoding="utf-8").strip()
        html = TEMPLATE.format(title=title, page=page, site=SITE, description=description, body=body)
        (ROOT / f"{page}.html").write_text(html, encoding="utf-8")
        print(f"games/{page}.html")
        for slug, anchor in LEGACY_SLUGS.items():
            (ROOT / slug).mkdir(exist_ok=True)
            (ROOT / slug / f"{page}.html").write_text(
                REDIRECT.format(title=title, page=page, site=SITE, anchor=anchor), encoding="utf-8")
            print(f"games/{slug}/{page}.html -> redirect")


if __name__ == "__main__":
    main()
