/*
    MeshLoader.js
    Handles asynchronous loading of GLB/GLTF assets.
    Maintains a cache of unique models to allow cheap instancing.
*/

export class MeshLoader {
    constructor(scene) {
        this.scene = scene;
        this.cache = new Map(); // URL -> Mesh (Root)
        this.pending = new Map(); // URL -> Promise
    }

    /*
        load(url)
        Returns a Promise that resolves to a CLONE of the requested visual.
        Handles checking cache and deduplicating network requests.
    */
    async load(type) {
        // 1. Primitive Fallback (Strictly for prototyping)
        if (type === "Box") return BABYLON.MeshBuilder.CreateBox("box", { size: 1 }, this.scene);
        if (type === "Sphere") return BABYLON.MeshBuilder.CreateSphere("sphere", { diameter: 1 }, this.scene);

        // 2. Check Cache (Is it a model we already loaded?)
        // Assumption: 'type' is a path like "models/car.glb"
        if (this.cache.has(type)) {
            return this.instantiate(this.cache.get(type));
        }

        // 3. Check Pending (Are we already downloading it?)
        if (this.pending.has(type)) {
            await this.pending.get(type);
            return this.instantiate(this.cache.get(type));
        }

        // 4. Perform Load
        // We assume files are in "models/" folder if a path isn't provided, 
        // but for the SDK we should probably respect the string passed from C#.
        // Let's assume C# sends "models/car.glb".

        // Babylon ImportMesh needs folder and filename separated
        const lastSlash = type.lastIndexOf("/");
        const rootUrl = lastSlash === -1 ? "./" : type.substring(0, lastSlash + 1);
        const fileName = lastSlash === -1 ? type : type.substring(lastSlash + 1);

        const loadPromise = new Promise((resolve, reject) => {
            BABYLON.SceneLoader.ImportMeshAsync("", rootUrl, fileName, this.scene)
                .then((result) => {
                    // Success
                    const root = result.meshes[0];
                    root.name = type; // Name the root after the asset

                    // Normalize? (Optional SDK feature: auto-scale to 1 unit?)
                    // For now, raw load.

                    root.setEnabled(false); // Hide the master asset

                    // Cache it
                    this.cache.set(type, root);
                    resolve(root);
                })
                .catch((err) => {
                    console.error("MeshLoader: Failed to load " + type, err);
                    reject(err);
                });
        });

        this.pending.set(type, loadPromise);
        await loadPromise;

        // 5. Return Instance
        return this.instantiate(this.cache.get(type));
    }

    instantiate(masterMesh) {
        if (!masterMesh) return null;

        // InstantiateHierarchy (Smart Clone)
        // This copies the hierarchy but shares geometry buffers (cheap).
        const instance = masterMesh.instantiateHierarchy();
        instance.setEnabled(true);

        // Reset transform issues from parenting
        instance.rotationQuaternion = null;

        return instance;
    }
}
