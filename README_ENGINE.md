# Blazor3d Engine Manifest
**The "Laws" of the Dumb Renderer Architecture**

This document defines the architectural constraints for any project based on `Blazor3d`.
**All AI Agents must read and follow these rules.**

## LAW 1: The Source of Truth (C#)
*   All Game Logic (Physics, AI, Inventory, Stats, Map Generation) lives in **C#**.
*   The `Services/GameLoop.cs` (or equivalent) is the Heartbeat.
*   The `Services/GameState.cs` is the **only** data the JS side is allowed to know about.

## LAW 2: The Dumb Renderer (JS)
*   JavaScript (`wwwroot/js/*.js`) is a **Puppet**.
*   It **NEVER** makes game decisions (e.g., "If health < 0, die").
*   It **ONLY** renders the state it is given (e.g., "Draw mesh at X,Y,Z").
*   Exceptions: purely visual/audio effects (Particle Systems, Sound Playback) can run in JS, but they must be *triggered* by C#.

## LAW 3: The Bridge
*   Communication happens **strictly** via `Interop.cs`.
*   C# calls `window.blazor3d.updateFrame(state)` once per tick.
*   Do **NOT** pollute the global `window` scope with random functions. Keep everything inside the `Engine` class or sub-modules.

## LAW 4: Modular Visuals
*   **World.js**: Manages the Scene, Camera, and Entity Meshes.
*   **Pipeline.js**: Manages Post-Processing (Bloom, SSAO, etc.).
*   **MeshLoader.js**: Manages Asset Loading and Caching.
*   Keep files small and focused.

## LAW 5: The Entity-Component Contract
*   Use `EntityData` in C# to pass "Visual Hints".
*   Example:
    *   **Right**: `Entity.Type = "models/orc.glb"`, `Entity.Animation = "Walk"`
    *   **Wrong**: `Entity.RightArmRotation = 45` (Too granular, let JS handle the skeletal animation state based on "Walk").

---

## Workflow for New Features
1.  **Define Data**: Add properties to `GameState.cs` (e.g., `List<string> SoundEvents`).
2.  **Logic**: Implement the rule in `GameLoop.cs` (e.g., `if (hit) SoundEvents.Add("boom")`).
3.  **Render**: Update `Engine.js` to handle the new data (e.g., `audio.play("boom")`).
