class HalftoneApp {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.gl = null;
        this.program = null;
        this.texture = null;
        this.imageData = null;
        
        // Uniforms
        this.uniforms = {};
        
        // Buffers
        this.positionBuffer = null;
        this.texCoordBuffer = null;
        
        // Controls
        this.controls = {};
        
        // Initialize the app
        this.init();
    }
    
    init() {
        // Initialize WebGL
        this.initWebGL();
        
        // Setup shaders
        this.initShaders();
        
        // Setup geometry
        this.initGeometry();
        
        // Setup controls (must be before event listeners)
        this.initControls();
        
        // Setup event listeners
        this.initEventListeners();
        
        // Resize canvas to fit container
        this.resizeCanvas();
        
        // Initial render to show test pattern
        this.render();
        
        console.log('Halftone app initialized successfully');
    }
    
    initWebGL() {
        this.gl = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl');
        
        if (!this.gl) {
            throw new Error('WebGL not supported');
        }
        
        // Set clear color to black
        this.gl.clearColor(0.0, 0.0, 0.0, 1.0);
        this.gl.enable(this.gl.BLEND);
        this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);
    }
    
    initShaders() {
        const vertexShaderSource = document.getElementById('vertex-shader').textContent;
        const fragmentShaderSource = document.getElementById('fragment-shader').textContent;
        
        const vertexShader = this.compileShader(vertexShaderSource, this.gl.VERTEX_SHADER);
        const fragmentShader = this.compileShader(fragmentShaderSource, this.gl.FRAGMENT_SHADER);
        
        this.program = this.gl.createProgram();
        this.gl.attachShader(this.program, vertexShader);
        this.gl.attachShader(this.program, fragmentShader);
        this.gl.linkProgram(this.program);
        
        if (!this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS)) {
            throw new Error('Shader program failed to link: ' + this.gl.getProgramInfoLog(this.program));
        }
        
        this.gl.useProgram(this.program);
        
        // Get uniform locations
        this.uniforms = {
            texture: this.gl.getUniformLocation(this.program, 'u_texture'),
            resolution: this.gl.getUniformLocation(this.program, 'u_resolution'),
            density: this.gl.getUniformLocation(this.program, 'u_density'),
            dotSize: this.gl.getUniformLocation(this.program, 'u_dotSize'),
            angle: this.gl.getUniformLocation(this.program, 'u_angle'),
            dotColor: this.gl.getUniformLocation(this.program, 'u_dotColor'),
            backgroundColor: this.gl.getUniformLocation(this.program, 'u_backgroundColor'),
            contrast: this.gl.getUniformLocation(this.program, 'u_contrast'),
            brightness: this.gl.getUniformLocation(this.program, 'u_brightness'),
            invert: this.gl.getUniformLocation(this.program, 'u_invert')
        };
    }
    
    compileShader(source, type) {
        const shader = this.gl.createShader(type);
        this.gl.shaderSource(shader, source);
        this.gl.compileShader(shader);
        
        if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
            const error = this.gl.getShaderInfoLog(shader);
            this.gl.deleteShader(shader);
            throw new Error('Shader compilation error: ' + error);
        }
        
        return shader;
    }
    
    initGeometry() {
        // Create a quad that covers the entire screen
        const positions = new Float32Array([
            -1.0, -1.0,
             1.0, -1.0,
            -1.0,  1.0,
             1.0,  1.0,
        ]);
        
        const texCoords = new Float32Array([
            0.0, 1.0,
            1.0, 1.0,
            0.0, 0.0,
            1.0, 0.0,
        ]);
        
        // Position buffer
        this.positionBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, positions, this.gl.STATIC_DRAW);
        
        const positionLocation = this.gl.getAttribLocation(this.program, 'a_position');
        this.gl.enableVertexAttribArray(positionLocation);
        this.gl.vertexAttribPointer(positionLocation, 2, this.gl.FLOAT, false, 0, 0);
        
        // Texture coordinate buffer
        this.texCoordBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.texCoordBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, texCoords, this.gl.STATIC_DRAW);
        
        const texCoordLocation = this.gl.getAttribLocation(this.program, 'a_texCoord');
        this.gl.enableVertexAttribArray(texCoordLocation);
        this.gl.vertexAttribPointer(texCoordLocation, 2, this.gl.FLOAT, false, 0, 0);
    }
    
    initControls() {
        this.controls = {
            density: document.getElementById('density'),
            dotSize: document.getElementById('dot-size'),
            angle: document.getElementById('angle'),
            dotColor: document.getElementById('dot-color'),
            backgroundColor: document.getElementById('background-color'),
            contrast: document.getElementById('contrast'),
            brightness: document.getElementById('brightness'),
            invert: document.getElementById('invert')
        };
        
        // Check if all controls were found
        Object.keys(this.controls).forEach(key => {
            if (!this.controls[key]) {
                console.error(`Control element not found: ${key}`);
            }
        });
        
        // Setup value displays
        this.valueDisplays = {
            density: document.getElementById('density-value'),
            dotSize: document.getElementById('dot-size-value'),
            angle: document.getElementById('angle-value'),
            contrast: document.getElementById('contrast-value'),
            brightness: document.getElementById('brightness-value')
        };
        
        // Check if all value displays were found
        Object.keys(this.valueDisplays).forEach(key => {
            if (!this.valueDisplays[key]) {
                console.error(`Value display element not found: ${key}`);
            }
        });
        
        // Update displays with initial values
        this.updateValueDisplays();
    }
    
    initEventListeners() {
        // Image upload
        document.getElementById('image-input').addEventListener('change', (e) => {
            if (e.target.files[0]) {
                this.loadImage(e.target.files[0]);
            }
        });
        
        // Control changes
        Object.keys(this.controls).forEach(key => {
            const control = this.controls[key];
            if (control) {
                control.addEventListener('input', () => {
                    console.log(`Control changed: ${key} = ${control.type === 'checkbox' ? control.checked : control.value}`);
                    this.updateValueDisplays();
                    this.render();
                });
                
                // Also add change event for color inputs
                if (control.type === 'color') {
                    control.addEventListener('change', () => {
                        console.log(`Color changed: ${key} = ${control.value}`);
                        this.updateValueDisplays();
                        this.render();
                    });
                }
            } else {
                console.error(`Failed to add event listener for control: ${key}`);
            }
        });
        
        // Export button
        document.getElementById('export-btn').addEventListener('click', () => {
            this.exportImage();
        });
        
        // Preset buttons
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.applyPreset(btn.dataset.preset);
            });
        });
        
        // Drag and drop
        this.initDragAndDrop();
        
        // Window resize
        window.addEventListener('resize', () => {
            this.resizeCanvas();
        });
    }
    
    initDragAndDrop() {
        const canvasContainer = document.querySelector('.canvas-container');
        const overlay = document.querySelector('.canvas-overlay');
        
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            canvasContainer.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            });
        });
        
        canvasContainer.addEventListener('dragenter', (e) => {
            if (overlay) overlay.classList.add('active');
        });
        
        canvasContainer.addEventListener('dragleave', (e) => {
            if (!canvasContainer.contains(e.relatedTarget)) {
                if (overlay) overlay.classList.remove('active');
            }
        });
        
        canvasContainer.addEventListener('drop', (e) => {
            if (overlay) overlay.classList.remove('active');
            const files = [...e.dataTransfer.files];
            const imageFile = files.find(file => file.type.startsWith('image/'));
            
            if (imageFile) {
                this.loadImage(imageFile);
            }
        });
    }
    
    updateValueDisplays() {
        if (this.valueDisplays.density && this.controls.density) {
            this.valueDisplays.density.textContent = `${this.controls.density.value} px`;
        }
        if (this.valueDisplays.dotSize && this.controls.dotSize) {
            this.valueDisplays.dotSize.textContent = parseFloat(this.controls.dotSize.value).toFixed(1);
        }
        if (this.valueDisplays.angle && this.controls.angle) {
            this.valueDisplays.angle.textContent = this.controls.angle.value + '°';
        }
        if (this.valueDisplays.contrast && this.controls.contrast) {
            this.valueDisplays.contrast.textContent = parseFloat(this.controls.contrast.value).toFixed(1);
        }
        if (this.valueDisplays.brightness && this.controls.brightness) {
            this.valueDisplays.brightness.textContent = parseFloat(this.controls.brightness.value).toFixed(1);
        }
    }
    
    loadImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                this.createTexture(img);
                this.updateImageInfo(img.width, img.height, file.name);
                this.render();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
    
    createTexture(image) {
        if (this.texture) {
            this.gl.deleteTexture(this.texture);
        }
        
        this.texture = this.gl.createTexture();
        this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
        
        // Set texture parameters
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
        
        // Upload image data
        this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, image);
        
        this.imageData = {
            width: image.width,
            height: image.height,
            image: image
        };
        
        // Resize canvas to match image aspect ratio
        this.resizeCanvasToImage();
    }
    
    resizeCanvas() {
        const container = document.querySelector('.canvas-container');
        const rect = container.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        // Set CSS size
        this.canvas.style.width = `${rect.width}px`;
        this.canvas.style.height = `${rect.height}px`;
        
        // Set actual pixel size for crisp rendering
        this.canvas.width = Math.max(1, Math.round(rect.width * dpr));
        this.canvas.height = Math.max(1, Math.round(rect.height * dpr));
        
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.imageData) {
            this.render();
        }
    }
    
    resizeCanvasToImage() {
        if (!this.imageData) return;
        
        const container = document.querySelector('.canvas-container');
        const containerRect = container.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        const imageAspect = this.imageData.width / this.imageData.height;
        const containerAspect = containerRect.width / containerRect.height;
        
        let cssWidth, cssHeight;
        
        if (imageAspect > containerAspect) {
            // Image is wider
            cssWidth = Math.min(containerRect.width, this.imageData.width);
            cssHeight = cssWidth / imageAspect;
        } else {
            // Image is taller
            cssHeight = Math.min(containerRect.height, this.imageData.height);
            cssWidth = cssHeight * imageAspect;
        }
        
        // Set CSS size
        this.canvas.style.width = `${cssWidth}px`;
        this.canvas.style.height = `${cssHeight}px`;
        
        // Set actual pixel size for crisp rendering
        const pixelWidth = Math.max(1, Math.round(cssWidth * dpr));
        const pixelHeight = Math.max(1, Math.round(cssHeight * dpr));
        this.canvas.width = pixelWidth;
        this.canvas.height = pixelHeight;
        
        this.gl.viewport(0, 0, pixelWidth, pixelHeight);
    }
    
    updateImageInfo(width, height, filename) {
        const info = document.getElementById('image-info');
        info.textContent = `${filename} - ${width} × ${height} pixels`;
    }
    
    createTestTexture() {
        if (this.texture) return; // Don't recreate if we already have one
        
        // Create a test gradient image
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Create a radial gradient
        const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.5, '#808080');
        gradient.addColorStop(1, '#000000');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        
        // Create WebGL texture from canvas
        this.texture = this.gl.createTexture();
        this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
        
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
        
        this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, canvas);
        
        this.imageData = {
            width: size,
            height: size,
            image: canvas
        };
        
        // Update info
        const info = document.getElementById('image-info');
        info.textContent = 'Test gradient - move sliders to see halftone effect';
        
        // Resize canvas to match
        this.resizeCanvasToImage();
    }
    
    render() {
        // Debug log
        console.log('Rendering with values:', {
            density: this.controls.density?.value,
            dotSize: this.controls.dotSize?.value,
            angle: this.controls.angle?.value
        });
        
        if (!this.texture || !this.imageData) {
            // Create a test gradient if no image is loaded
            this.createTestTexture();
            if (!this.texture) {
                this.gl.clear(this.gl.COLOR_BUFFER_BIT);
                return;
            }
        }
        
        this.gl.clear(this.gl.COLOR_BUFFER_BIT);
        
        // Bind texture
        this.gl.activeTexture(this.gl.TEXTURE0);
        this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
        this.gl.uniform1i(this.uniforms.texture, 0);
        
        // Set uniforms
        this.gl.uniform2f(this.uniforms.resolution, this.canvas.width, this.canvas.height);
        this.gl.uniform1f(this.uniforms.density, parseFloat(this.controls.density.value));
        this.gl.uniform1f(this.uniforms.dotSize, parseFloat(this.controls.dotSize.value));
        this.gl.uniform1f(this.uniforms.angle, parseFloat(this.controls.angle.value));
        
        // Convert hex colors to RGB
        const dotColor = this.hexToRgb(this.controls.dotColor.value);
        const backgroundColor = this.hexToRgb(this.controls.backgroundColor.value);
        
        this.gl.uniform3f(this.uniforms.dotColor, dotColor.r / 255, dotColor.g / 255, dotColor.b / 255);
        this.gl.uniform3f(this.uniforms.backgroundColor, backgroundColor.r / 255, backgroundColor.g / 255, backgroundColor.b / 255);
        
        this.gl.uniform1f(this.uniforms.contrast, parseFloat(this.controls.contrast.value));
        this.gl.uniform1f(this.uniforms.brightness, parseFloat(this.controls.brightness.value));
        this.gl.uniform1i(this.uniforms.invert, this.controls.invert.checked);
        
        // Draw
        this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
    }
    
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
    
    applyPreset(presetName) {
        const presets = {
            newspaper: {
                density: 80,
                dotSize: 1.2,
                angle: 45,
                dotColor: '#000000',
                backgroundColor: '#ffffff',
                contrast: 1.3,
                brightness: 0.1,
                invert: false
            },
            magazine: {
                density: 120,
                dotSize: 0.8,
                angle: 15,
                dotColor: '#1a1a1a',
                backgroundColor: '#f8f8f8',
                contrast: 1.1,
                brightness: 0.0,
                invert: false
            },
            poster: {
                density: 40,
                dotSize: 1.8,
                angle: 30,
                dotColor: '#ff0000',
                backgroundColor: '#ffffff',
                contrast: 1.5,
                brightness: -0.2,
                invert: false
            },
            vintage: {
                density: 60,
                dotSize: 1.4,
                angle: 60,
                dotColor: '#4a2c2a',
                backgroundColor: '#f5f1e8',
                contrast: 0.9,
                brightness: 0.2,
                invert: false
            }
        };
        
        const preset = presets[presetName];
        if (preset) {
            Object.keys(preset).forEach(key => {
                if (this.controls[key]) {
                    if (key === 'invert') {
                        this.controls[key].checked = preset[key];
                    } else {
                        this.controls[key].value = preset[key];
                    }
                }
            });
            
            this.updateValueDisplays();
            this.render();
        }
    }
    
    exportImage() {
        if (!this.imageData) {
            alert('Please load an image first');
            return;
        }
        
        const scale = parseInt(document.getElementById('export-scale').value);
        
        // Create a temporary canvas for export
        const exportCanvas = document.createElement('canvas');
        const exportWidth = this.imageData.width * scale;
        const exportHeight = this.imageData.height * scale;
        
        exportCanvas.width = exportWidth;
        exportCanvas.height = exportHeight;
        
        const exportGl = exportCanvas.getContext('webgl') || exportCanvas.getContext('experimental-webgl');
        
        if (!exportGl) {
            alert('WebGL not available for export');
            return;
        }
        
        // Setup export WebGL context (similar to main setup but with export canvas)
        this.setupExportContext(exportGl, exportCanvas);
        
        // Render to export canvas
        this.renderToCanvas(exportGl, exportCanvas);
        
        // Download the image
        exportCanvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `halftone-${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    }
    
    setupExportContext(gl, canvas) {
        // Copy shader program setup
        const vertexShaderSource = document.getElementById('vertex-shader').textContent;
        const fragmentShaderSource = document.getElementById('fragment-shader').textContent;
        
        const vertexShader = this.compileShaderForContext(gl, vertexShaderSource, gl.VERTEX_SHADER);
        const fragmentShader = this.compileShaderForContext(gl, fragmentShaderSource, gl.FRAGMENT_SHADER);
        
        const program = gl.createProgram();
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);
        
        gl.useProgram(program);
        
        // Setup geometry for export context
        const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
        const texCoords = new Float32Array([0, 1, 1, 1, 0, 0, 1, 0]);
        
        const positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
        
        const positionLocation = gl.getAttribLocation(program, 'a_position');
        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
        
        const texCoordBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, texCoords, gl.STATIC_DRAW);
        
        const texCoordLocation = gl.getAttribLocation(program, 'a_texCoord');
        gl.enableVertexAttribArray(texCoordLocation);
        gl.vertexAttribPointer(texCoordLocation, 2, gl.FLOAT, false, 0, 0);
        
        // Store for rendering
        canvas._program = program;
        canvas._uniforms = {
            texture: gl.getUniformLocation(program, 'u_texture'),
            resolution: gl.getUniformLocation(program, 'u_resolution'),
            density: gl.getUniformLocation(program, 'u_density'),
            dotSize: gl.getUniformLocation(program, 'u_dotSize'),
            angle: gl.getUniformLocation(program, 'u_angle'),
            dotColor: gl.getUniformLocation(program, 'u_dotColor'),
            backgroundColor: gl.getUniformLocation(program, 'u_backgroundColor'),
            contrast: gl.getUniformLocation(program, 'u_contrast'),
            brightness: gl.getUniformLocation(program, 'u_brightness'),
            invert: gl.getUniformLocation(program, 'u_invert')
        };
    }
    
    compileShaderForContext(gl, source, type) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            const error = gl.getShaderInfoLog(shader);
            gl.deleteShader(shader);
            throw new Error('Export shader compilation error: ' + error);
        }
        
        return shader;
    }
    
    renderToCanvas(gl, canvas) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0.0, 0.0, 0.0, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        
        // Create texture for export
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.imageData.image);
        
        // Set uniforms
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(canvas._uniforms.texture, 0);
        
        gl.uniform2f(canvas._uniforms.resolution, canvas.width, canvas.height);
        gl.uniform1f(canvas._uniforms.density, parseFloat(this.controls.density.value));
        gl.uniform1f(canvas._uniforms.dotSize, parseFloat(this.controls.dotSize.value));
        gl.uniform1f(canvas._uniforms.angle, parseFloat(this.controls.angle.value));
        
        const dotColor = this.hexToRgb(this.controls.dotColor.value);
        const backgroundColor = this.hexToRgb(this.controls.backgroundColor.value);
        
        gl.uniform3f(canvas._uniforms.dotColor, dotColor.r / 255, dotColor.g / 255, dotColor.b / 255);
        gl.uniform3f(canvas._uniforms.backgroundColor, backgroundColor.r / 255, backgroundColor.g / 255, backgroundColor.b / 255);
        
        gl.uniform1f(canvas._uniforms.contrast, parseFloat(this.controls.contrast.value));
        gl.uniform1f(canvas._uniforms.brightness, parseFloat(this.controls.brightness.value));
        gl.uniform1i(canvas._uniforms.invert, this.controls.invert.checked);
        
        // Draw
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
}

// Initialize the app when the page loads
window.addEventListener('load', () => {
    try {
        new HalftoneApp();
    } catch (error) {
        console.error('Failed to initialize halftone app:', error);
        alert('Failed to initialize the application. Please check if your browser supports WebGL.');
    }
});