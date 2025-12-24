using Microsoft.JSInterop;
using System.Threading.Tasks;

namespace Blazor3d.Services
{
    public class Interop
    {
        private readonly IJSRuntime _jsSelection;

        public Interop(IJSRuntime js)
        {
            _jsSelection = js;
        }

        public async Task InitializeEngine(string canvasId)
        {
            // Call window.blazor3d.initialize(canvasId)
            await _jsSelection.InvokeVoidAsync("blazor3d.initialize", canvasId);
        }

        public async Task UpdateFrame(GameState state)
        {
            // Fire and forget (Void) for speed. 
            // We don't want to wait for the render to finish before calculating the next frame logic
            // providing we don't flood the queue.
            await _jsSelection.InvokeVoidAsync("blazor3d.updateFrame", state);
        }
    }
}
