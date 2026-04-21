# Cultural Caravan

A small, dependency-free interactive slide deck for kids to explore the history and culture of Pakistan, Iran, and Afghanistan.

## Run

Open `index.html` in a browser.

## Included

- Slide-based storytelling with previous/next navigation
- Keyboard support with left and right arrows
- Interactive flip cards, tap-to-reveal tiles, and a rotating quiz
- Contextual images on each country slide plus a slideshow-driven media gallery
- Local media folders for country-specific images, audio, and video assets
- Responsive layout for desktop and mobile

## Media Structure

- `pakistan/images`, `pakistan/audio`, `pakistan/video`
- `iran/images`, `iran/audio`, `iran/video`
- `afghanistan/images`, `afghanistan/audio`, `afghanistan/video`

The slideshow content is configured in `media-config.js`.
Use local files from those folders in the deck and slideshow.

## Updating Media

1. Add or replace files inside the country folders.
2. Update the matching entry in `media-config.js`.

Country slide images in `index.html` should also point to files in the country folders.

## GitHub Pages

This project is ready to publish as a GitHub Pages project site.

Suggested repository:
- `jaf08/multi-cultural-deck`

Suggested Pages URL:
- `https://jaf08.github.io/multi-cultural-deck/`

Recommended setup:
1. Create a public GitHub repository named `multi-cultural-deck` under `https://github.com/jaf08`.
2. Push the contents of this folder to the `main` branch.
3. In the repository settings, open `Pages`.
4. Set the source to `Deploy from a branch`.
5. Choose branch `main` and folder `/ (root)`.
6. Save, then wait for GitHub Pages to publish.

The project uses relative asset paths, so it should work correctly from a GitHub Pages project URL.
