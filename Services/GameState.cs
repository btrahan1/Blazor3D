using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace Blazor3d.Services
{
    // The "Snapshot" we send to JS every frame
    public class GameState
    {
        [JsonPropertyName("entities")]
        public List<EntityData> Entities { get; set; } = new List<EntityData>();

        [JsonPropertyName("events")]
        public List<GameEvent> Events { get; set; } = new List<GameEvent>();
    }

    public class GameEvent
    {
        [JsonPropertyName("type")]
        public string Type { get; set; } = string.Empty; // e.g., "PlaySound"

        [JsonPropertyName("data")]
        public string Data { get; set; } = string.Empty; // e.g., "boom.mp3"
    }

    public class EntityData
    {
        [JsonPropertyName("id")]
        public string Id { get; set; } = string.Empty;

        [JsonPropertyName("type")]
        public string Type { get; set; } = string.Empty;

        [JsonPropertyName("x")]
        public float X { get; set; }

        [JsonPropertyName("y")]
        public float Y { get; set; }

        [JsonPropertyName("z")]
        public float Z { get; set; }

        [JsonPropertyName("rot")]
        public float Rot { get; set; } // Y Rotation

        [JsonPropertyName("scaleX")]
        public float ScaleX { get; set; } = 1.0f;

        [JsonPropertyName("scaleY")]
        public float ScaleY { get; set; } = 1.0f;

        [JsonPropertyName("scaleZ")]
        public float ScaleZ { get; set; } = 1.0f;

        [JsonPropertyName("parentId")]
        public string? ParentId { get; set; }
    }
}
