using Microsoft.JSInterop;
using System.Collections.Generic;

namespace Blazor3d.Services
{
    public class InputService
    {
        // Simple State Map
        private HashSet<string> _keysDown = new HashSet<string>();

        // Called from JS or Blazor component
        public void SetKeyDown(string key) 
        {
            if (!_keysDown.Contains(key)) _keysDown.Add(key);
        }

        public void SetKeyUp(string key)
        {
            if (_keysDown.Contains(key)) _keysDown.Remove(key);
        }

        public bool IsKeyDown(string key)
        {
            return _keysDown.Contains(key);
        }

        // Helpers
        public float GetAxis(string positive, string negative)
        {
            float val = 0;
            if (IsKeyDown(positive)) val += 1;
            if (IsKeyDown(negative)) val -= 1;
            return val;
        }
    }
}
