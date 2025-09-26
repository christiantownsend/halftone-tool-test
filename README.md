# WebGL Halftone Tool

A powerful web-based tool that converts images into halftone patterns using WebGL shaders for real-time processing.

## Features

- **Real-time preview** - See changes instantly as you adjust parameters
- **WebGL-powered** - Hardware-accelerated image processing for smooth performance
- **Comprehensive controls**:
  - Dot density (10-200)
  - Dot size (0.1-2.0)
  - Halftone angle (0-90°)
  - Custom dot and background colors
  - Contrast and brightness adjustment
  - Invert option
- **Preset styles** - Quick settings for newspaper, magazine, poster, and vintage looks
- **High-resolution export** - Export at 1x, 2x, 4x, or 8x the original resolution
- **Drag & drop support** - Simply drag images onto the canvas
- **Responsive design** - Works on desktop and mobile devices

## Usage

1. **Start the server**:
   ```bash
   cd halftone-tool
   python3 -m http.server 8000
   ```

2. **Open in browser**:
   Navigate to `http://localhost:8000`

3. **Load an image**:
   - Click "Upload Image" and select a file
   - Or drag and drop an image onto the canvas

4. **Adjust settings**:
   - Use the sliders in the left panel to control the halftone effect
   - Try the preset buttons for quick styles
   - See live preview on the right canvas

5. **Export your result**:
   - Choose export scale (1x-8x)
   - Click "Export Image" to download as PNG

## Controls Explained

- **Dot Density**: How many dots per area (higher = finer detail)
- **Dot Size**: Size of individual dots (larger = more coverage)
- **Halftone Angle**: Rotation angle of the dot pattern
- **Dot Color**: Color of the halftone dots
- **Background Color**: Color of the background/spaces between dots
- **Contrast**: Adjusts the contrast of the source image
- **Brightness**: Adjusts the brightness of the source image
- **Invert**: Inverts the luminance values

## Preset Styles

- **Newspaper**: Classic newspaper halftone (45°, medium density)
- **Magazine**: Fine magazine printing (15°, high density)
- **Poster**: Bold poster style (30°, low density, red dots)
- **Vintage**: Retro sepia tone effect (60°, warm colors)

## Technical Requirements

- Modern web browser with WebGL support
- JavaScript enabled

## Browser Compatibility

- Chrome 56+
- Firefox 51+
- Safari 10+
- Edge 79+

## Troubleshooting

If the sliders aren't working:
1. Check browser console for errors
2. Ensure WebGL is supported and enabled
3. Try refreshing the page

If no image appears:
- A test gradient should appear automatically
- Move the sliders to see the halftone effect
- Upload an image for better results

## File Structure

```
halftone-tool/
├── index.html      # Main HTML structure
├── style.css       # Styling and layout
├── main.js         # JavaScript application logic
└── README.md       # This file
```

## Development

The tool is built with vanilla JavaScript and WebGL shaders. The main components are:

- **HTML**: Control panel layout and canvas container
- **CSS**: Dark theme styling with responsive design
- **JavaScript**: WebGL setup, shader compilation, image processing, and UI handling
- **GLSL Shaders**: Vertex and fragment shaders for the halftone effect

The halftone effect is computed in the fragment shader using:
1. Luminance calculation from the source image
2. Grid-based dot positioning with rotation
3. Distance-based circular dot rendering
4. Color mixing between dot and background colors