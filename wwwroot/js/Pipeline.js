/*
    Pipeline.js
    Manages the "Hollywood" Post-Processing stack.
*/

export class Pipeline {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.pipeline = null;
    }

    enableStandardPipeline() {
        // Default Rendering Pipeline (The easy "Make it look good" button)
        this.pipeline = new BABYLON.DefaultRenderingPipeline(
            "defaultPipeline",
            true, // HDR?
            this.scene,
            [this.camera]
        );

        // 1. Anti-Aliasing (FXAA)
        this.pipeline.fxaaEnabled = true;

        // 2. Bloom (Glow)
        this.pipeline.bloomEnabled = true;
        this.pipeline.bloomThreshold = 0.8; // Only bright things glow
        this.pipeline.bloomWeight = 0.3;
        this.pipeline.bloomKernel = 64;
        this.pipeline.bloomScale = 0.5;

        // 3. Chromatic Aberration (Lens Imperfection)
        this.pipeline.chromaticAberrationEnabled = true;
        this.pipeline.chromaticAberration.aberrationAmount = 5; // Subtle

        // 4. Grain (Film Noise)
        this.pipeline.grainEnabled = true;
        this.pipeline.grain.intensity = 5; // Very subtle texture
        this.pipeline.grain.animated = true;

        console.log("Pipeline: HOLLYWOOD ENABLED");
    }
}
