# EliteMotionZ

EliteMotionZ is a browser-based stop-motion studio for capturing, organizing, previewing, and exporting animated films. It supports live camera capture, imported images, timeline editing, onion skinning, adjustable playback speed, and local project storage.

**Live demo:** [https://shahadah-studs.github.io/EliteMotionZ/](https://shahadah-studs.github.io/EliteMotionZ/)

## Features

- Capture frames directly from a connected camera
- Switch between available video devices
- Import one or more image files as frames
- Reorder, duplicate, and delete timeline frames
- Preview frames with adjustable frames per second
- Use onion skinning to compare the selected frame with the previous frame
- Toggle a rule-of-thirds composition grid
- Switch between live camera view and animation playback
- Save films locally in the browser
- Open, manage, and delete previously saved projects
- Export completed animations as WebM video
- Use keyboard shortcuts for playback and capture

## Technology

EliteMotionZ is built without frameworks or build tools:

- HTML for the application structure
- CSS for layout and visual themes
- Vanilla JavaScript for application behavior
- IndexedDB for browser-local project storage
- MediaDevices API for camera access
- Canvas API for frame capture and playback
- MediaRecorder API for WebM export
- Drag-and-drop browser APIs for timeline ordering

## Project Structure

```text
EliteMotionZ/
├── .github/
│   └── workflows/
├── css/
│   ├── studio.css
│   └── theme.css
├── js/
│   ├── app.js
│   ├── camera.js
│   ├── db.js
│   ├── exporter.js
│   └── timeline.js
├── index.html
└── README.md
```

### Main Files

- `index.html` provides the studio interface, camera viewport, controls, timeline, and saved-project dialog.
- `css/theme.css` contains the core visual theme.
- `css/studio.css` contains layout and component-specific styles.
- `js/app.js` coordinates application state and user interactions.
- `js/camera.js` handles camera access, device selection, and frame capture.
- `js/timeline.js` manages timeline rendering, playback, onion skinning, and frame ordering.
- `js/db.js` provides IndexedDB-based project persistence.
- `js/exporter.js` renders saved frames to a canvas and records a WebM file.

## Getting Started

### Run Locally

Camera access is generally available on localhost or a secure HTTPS connection.

1. Clone the repository:

```bash
git clone https://github.com/Shahadah-studs/EliteMotionZ.git
cd EliteMotionZ
```

2. Start a local server:

```bash
python3 -m http.server 8000
```

3. Open `http://localhost:8000` in a browser.

No package installation or compilation is required.

### Use GitHub Pages

The repository is configured for GitHub Pages and is available at:

[https://shahadah-studs.github.io/EliteMotionZ/](https://shahadah-studs.github.io/EliteMotionZ/)

## How to Create a Stop-Motion Film

1. Open EliteMotionZ.
2. Select **Enable Camera** and grant camera permissions.
3. Choose a camera from the camera selector if multiple devices are available.
4. Position the subject and adjust the onion-skin opacity if needed.
5. Select the red shutter button or press **Enter** to capture a frame.
6. Adjust, reposition, or replace the subject.
7. Capture additional frames.
8. Use the timeline to reorder, duplicate, or remove frames.
9. Select **Play** or press **Space** to preview the film.
10. Adjust the FPS slider to change playback speed.
11. Select **Export** to download a WebM video.

## Controls

| Control | Action |
|---|---|
| Shutter button | Capture a frame |
| Enter | Capture a frame |
| Space | Start or pause playback |
| Live | Return to the live camera view |
| FPS slider | Change playback speed |
| Onion slider | Change onion-skin opacity |
| Grid button | Toggle the rule-of-thirds grid |
| Import button | Import image files as frames |
| Duplicate | Add a copy of the selected frame |
| Delete | Remove the selected frame |
| Play | Preview the film |
| Export | Download the film as WebM |
| New | Create a new project |
| My Films | View saved projects |

## Project Storage

Projects are stored in the browser using IndexedDB under the database name `EliteMotionZ_DB`.

Stored data includes:

- Project title
- Frame sources
- Frames-per-second setting
- Update timestamp
- Project ID

Because storage is browser-based, projects are limited to the current browser profile and origin. Clearing browser storage or using private browsing may remove saved films.

## Camera Requirements

EliteMotionZ requires a browser that supports:

- `navigator.mediaDevices`
- `getUserMedia`
- MediaDevices enumeration
- HTML Canvas
- IndexedDB
- MediaRecorder

For reliable camera and export support, use a recent version of Chrome, Edge, Firefox, or Safari. Camera availability depends on browser permissions and the capabilities of the connected device.

## Export Behavior

The exporter creates a 1280 by 720 canvas, draws each frame using the selected frames-per-second value, and records the result through `MediaRecorder` with the MIME type `video/webm`.

Browser support and exported video compatibility can vary.

## Development

EliteMotionZ does not use dependencies or a package manager. Edit the HTML, CSS, and JavaScript files directly, then refresh the browser.

### Suggested Enhancements

- GIF export
- PNG or JPEG frame export
- Cloud project synchronization
- Undo and redo
- Timeline trimming
- Audio tracks
- Frame duration overrides
- Keyboard shortcut help
- Project versioning
- Accessibility improvements
- Automated browser testing

## Browser Permissions

On first use, the browser asks for permission to access the camera. If permission is denied:

1. Open the browser's site settings.
2. Locate EliteMotionZ.
3. Allow camera access.
4. Reload the page.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a descriptive feature branch.
3. Make and test the changes locally.
4. Commit the changes with a clear message.
5. Open a pull request.

Please test camera, timeline, persistence, and export behavior before submitting changes.

## License

No license has been specified for this repository. All rights remain with the repository owner unless a license is added.
