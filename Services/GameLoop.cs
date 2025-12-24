using Microsoft.JSInterop;
using System;
using System.Threading.Tasks;

namespace Blazor3d.Services
{
    public class GameLoop
    {
        private readonly Interop _interop;
        private readonly InputService _input;
        private bool _running;
        public GameState CurrentState { get; private set; }

        // Logic Data (Private)
        private float _time;
        private EntityData _cube; // A test object

        public GameLoop(Interop interop, InputService input)
        {
            _interop = interop;
            _input = input;
            CurrentState = new GameState();
            
            // Init test world
            _cube = new EntityData { Id = "test_cube", Type = "Box", Y = 1 };
            CurrentState.Entities.Add(_cube);
        }

        public async Task Start()
        {
            if (_running) return;
            _running = true;
            await Loop();
        }

        public void Stop()
        {
            _running = false;
        }

        private async Task Loop()
        {
            var lastTime = DateTime.UtcNow;

            while (_running)
            {
                var now = DateTime.UtcNow;
                var dt = (float)(now - lastTime).TotalSeconds;
                lastTime = now;

                UpdateLogic(dt); 
                await _interop.UpdateFrame(CurrentState);

                // Small delay to keep CPU usage sane (approx 60fps target)
                await Task.Delay(16); 
            }
        }

        private void UpdateLogic(float dt)
        {
            _time += dt;
            float speed = 5.0f * dt;

            // Player Control (WASD)
            // Note: "KeyW", "KeyS" etc are standard DOM codes
            float moveX = _input.GetAxis("KeyD", "KeyA"); // Right - Left
            float moveZ = _input.GetAxis("KeyW", "KeyS"); // Up - Down

            _cube.X += moveX * speed;
            _cube.Z += moveZ * speed;
            
            // Simple rotation just to show it's alive
            _cube.Rot += dt;

            // Clear previous events (Important! We reconstruct the state usually, but strictly speaking lists persist if not cleared)
            CurrentState.Events.Clear();

            // Test Event: Spacebar
            if (_input.IsKeyDown("Space"))
            {
                // Debounce simple test (in real game, use a cooldown)
                CurrentState.Events.Add(new GameEvent { Type = "PlaySound", Data = "laser.mp3" });
            }
        }
    }
}
