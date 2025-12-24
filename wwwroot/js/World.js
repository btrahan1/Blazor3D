/*
    World.js
    Manages the Scene, Camera, Lights, and Entity meshes.
*/

export class World {
    constructor(engine, canvas) {
        this.engine = engine;
        this.canvas = canvas;
        this.scene = null;
        this.camera = null;
        this.light = null;
        this.entities = new Map(); // ID -> Mesh

        this.loader = null; // Injected
        this.loadingEntities = new Set(); // ID
    }

    setLoader(loader) {
        this.loader = loader;
    }

    createScene() {
        this.scene = new BABYLON.Scene(this.engine);

        // Base Atmosphere
        this.scene.clearColor = new BABYLON.Color3(0.1, 0.1, 0.15); // Dark Space/Night
        this.scene.ambientColor = new BABYLON.Color3(0.5, 0.5, 0.5);

        // Camera (ArcRotate for now, easier to debug)
        this.camera = new BABYLON.ArcRotateCamera("Camera", -Math.PI / 2, Math.PI / 3, 10, BABYLON.Vector3.Zero(), this.scene);
        this.camera.attachControl(this.canvas, true);
        this.camera.wheelPrecision = 50;

        // Lighting (PBR Environment usually replaces this, but we keep a generic light for safety)
        this.light = new BABYLON.HemisphericLight("light1", new BABYLON.Vector3(0, 1, 0), this.scene);
        this.light.intensity = 0.7;

        // Ground (Reference)
        var ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 100, height: 100 }, this.scene);
        var gridMat = new BABYLON.StandardMaterial("grid", this.scene);
        gridMat.wireframe = true;
        gridMat.diffuseColor = new BABYLON.Color3(0.3, 0.3, 0.3);
        ground.material = gridMat;
    }

    updateFromState(gameState) {
        // "Dumb Renderer" Logic
        // gameState contains a list of entities with { id, type, x, y, z, rot }

        if (!gameState || !gameState.entities) return;

        // 1. Update Existing / Create New
        for (let entityData of gameState.entities) {
            let mesh = this.entities.get(entityData.id);

            if (!mesh) {
                // If checking found nothing, and we aren't already loading it...
                if (!this.loadingEntities.has(entityData.id)) {
                    this.loadingEntities.add(entityData.id);
                    // Start Async Load
                    this.loader.load(entityData.type).then(loadedMesh => {
                        this.entities.set(entityData.id, loadedMesh);
                        this.loadingEntities.delete(entityData.id);

                        // Apply initial pos immediately
                        if (loadedMesh) {
                            loadedMesh.position.x = entityData.x;
                            loadedMesh.position.y = entityData.y;
                            loadedMesh.position.z = entityData.z;
                        }
                    });
                }
                // Skip update this frame (visual pop-in is acceptable for now)
                continue;
            }

            // Sync Transform
            mesh.position.x = entityData.x;
            mesh.position.y = entityData.y;
            mesh.position.z = entityData.z;
            mesh.rotation.y = entityData.rot;

            // Sync Scaling
            if (entityData.scaleX !== undefined) {
                mesh.scaling.x = entityData.scaleX;
                mesh.scaling.y = entityData.scaleY;
                mesh.scaling.z = entityData.scaleZ;
            }

            // Sync Parenting
            if (entityData.parentId) {
                let parentMesh = this.entities.get(entityData.parentId);
                if (parentMesh && mesh.parent !== parentMesh) {
                    mesh.parent = parentMesh;
                }
            } else {
                if (mesh.parent) mesh.setParent(null);
            }
        }

        // 2. Cleanup? (Optional: if entity not in list, dispose it)
    }

    createMesh(type, id) {
        // Placeholder Factory
        // Later this will load GLBs
        let mesh;
        if (type === "Player") {
            mesh = BABYLON.MeshBuilder.CreateBox("p_" + id, { size: 1 }, this.scene);
        } else {
            mesh = BABYLON.MeshBuilder.CreateSphere("e_" + id, { diameter: 1 }, this.scene);
        }
        return mesh;
    }
}
