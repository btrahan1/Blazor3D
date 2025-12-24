import { World } from "./World.js";
import { Pipeline } from "./Pipeline.js";
import { MeshLoader } from "./MeshLoader.js";

export class Engine {
    constructor() {
        this.canvas = null;
        this.engine = null;
        this.world = null;
        this.pipeline = null;
        this.loader = null;
    }

    // Called by C# Interop
    initialize(canvasId) {
        this.canvas = document.getElementById(canvasId);

        // Optimize for WebGL2
        this.engine = new BABYLON.Engine(this.canvas, true, {
            preserveDrawingBuffer: true,
            stencil: true,
            disableWebGL2Support: false
        });

        // Create Sub-Systems
        this.world = new World(this.engine, this.canvas);
        this.world.createScene();

        // SDK: Loader
        this.loader = new MeshLoader(this.world.scene);
        this.world.setLoader(this.loader); // Inject loader into world

        this.pipeline = new Pipeline(this.world.scene, this.world.camera);
        this.pipeline.enableStandardPipeline();

        // Start local render loop (The Puppet Loop)
        // Note: Logic is driven by C#, but we render as fast as the browser allows
        this.engine.runRenderLoop(() => {
            if (this.world.scene) {
                this.world.scene.render();
            }
        });

        // Resize handling
        window.addEventListener("resize", () => {
            this.engine.resize();
        });

        console.log("Blazor3d Engine Initialized (ES6 Mode)");
    }

    // Called by C# every game tick
    updateFrame(gameState) {
        // 1. Update World (Entities)
        if (this.world) {
            this.world.updateFromState(gameState);
        }

        // 2. Handle Events (One-Shots)
        if (gameState.events && gameState.events.length > 0) {
            for (let evt of gameState.events) {
                this.handleEvent(evt);
            }
        }
    }

    handleEvent(evt) {
        // SDK: Central Event Dispatcher
        console.log("Event Received:", evt.type, evt.data);

        if (evt.type === "PlaySound") {
            // Placeholder: In a real game, this calls AudioSystem.play(evt.data)
            // For now, visual feedback
            console.log("♫ Playing Sound: " + evt.data);
        }
    }
}

// Export a global instance for Interop to find easily, 
// or C# can call specific module exports if we set up IJSObjectReference.
// For simplicity in Blazor, attaching to window is the easiest "Boot" step.
window.blazor3d = new Engine();
