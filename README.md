# Reel Link Picker
A lightweight, local-only Chrome extension for collecting video and Reel links from pages you are already browsing. It supports Instagram, YouTube (including Shorts) and TikTok.

## Features
- Hover a visible video card to display its permalink and copy it without opening the video.
- Open the side panel to copy an individual link or **Copy All** visible video links.
- Save links and notes into a local notepad; copy notes or export the visible list as a plain-text file.
- **Bulk Reel / Video Links** adds all visible links to a saved, deduplicated queue across scrolling and tab changes. Copy or download the full link list as a `.txt` file, or open queued videos one at a time for official download options.
- **Download via FastDL** appears next to Copy on Instagram and in the side panel. Clicking sends that Instagram permalink to FastDL's documented `f-d.app` redirect and opens its download page. Choose the available MP4 there; no automatic download or FastDL API key is needed. FastDL is a separate service, works with public posts, and has its own terms.
- Use **Open video / download options** to visit the item's official platform page and use a download feature if available. This extension does not retrieve or download protected media.

## Install (Chrome 116+)
1. Download or clone this repository and extract the files if necessary.
2. Open `chrome://extensions`, enable Developer mode, and choose **Load unpacked**.
3. Select the directory containing `manifest.json`.
4. Pin **Reel Link Picker** from the extensions menu, then open a supported website and refresh the page.
5. Click the extension icon to open the side panel.

## Usage
Hover a visible video card or link. The current permalink appears in the panel and a small copy button appears over the card. Click Copy All to collect visible, deduplicated links. Refresh the list after scrolling. Instagram post links are optional; Reels exposed through /p/ are recognized when their visible page markup identifies them as Reels.

## Privacy and limitations
No account credentials, analytics, cookies, backend, or automatic network requests are used by the extension. Clicking Download via FastDL intentionally opens a third-party site and shares the selected Instagram permalink; only use it for content you may download. The notes and bulk link queue stay in the browser's local storage. Clipboard access is for explicit Copy actions. Content script access is limited to the three supported sites. The extension reads visible page anchors; cards without exposed permalinks cannot be resolved until opened. Sites can change their markup, so live compatibility may vary. Use the extension in accordance with applicable platform terms and only download or reuse content you have permission to use. This is not affiliated with Instagram, YouTube, TikTok, or their owners.

## Development
No dependencies or build step are required. Run `node test-links.js` (Node.js) to test link normalization and classification. Browser verification: load the unpacked extension and test visible result cards, copying, scrolling, and notes. Instagram hover was observed live; the added YouTube/TikTok patterns were tested with synthetic URLs and still need real-site testing.

## License
MIT; see LICENSE.
