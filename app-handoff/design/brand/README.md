# Brand source

The website renders the configured brand name in Instrument Serif with an optional uploaded logo. The default is Elowalls. wordmark.svg contains outlines of that text in the web dark theme foreground. wordmark.png is its transparent raster export. These are newly rendered reference assets from the website font, not an uploaded logo or approved launcher artwork. No original SVG/PNG logo or app icon source is tracked. Obtain an approved square master, adaptive layers and store assets before release.

The owner edits Site settings. Keys are brand.name, brand.tagline, brand.logoUrl and brand.faviconUrl. The frontend reads them in apps/web/lib/brand.ts and site-chrome.ts. They are not in mobile config. A domain change does not rename the site automatically. Update settings, app metadata, brand assets, links, provider callbacks and domain verification together.

Use ../tokens.ts or ../tokens.json. Web spacing and breakpoints are px, type scale is rem, radii include CSS units. The app branch contains the supplied nine dark teal palette values and font names. No Figma source was supplied for glass, glass-stroke, nav-surface, scrim, app spacing, radii or a separate app type scale. Null means pending design input, never transparent black. Do not silently substitute web CSS dimensions.
