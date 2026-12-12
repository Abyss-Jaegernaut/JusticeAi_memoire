#version 460 core
#include <flutter/runtime_effect.glsl>

uniform vec2 uSize;
uniform float uTime;
uniform float uIntensity;

out vec4 fragColor;

void main() {
    vec2 res = max(uSize, vec2(1.0));
    vec2 uv = FlutterFragCoord().xy / res;
    float aspect = res.x / res.y;
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

    // Seamless 8.6s periodic loop: TAU / 8.6 = 0.7306029427
    float phase = mod(uTime, 8.6) * 0.7306029427;
    float intensity = uIntensity <= 0.0 ? 1.0 : clamp(uIntensity, 0.0, 1.0);

    // Low-angle lagoon perspective: compressed ripples near horizon, broader foreground swells
    float depth = mix(3.4, 0.85, pow(clamp(uv.y, 0.0, 1.0), 0.85));

    // Layered nocturnal swells + fine horizontal shimmer harmonics (exact 8.6s loop)
    float w1 = sin(p.y * 11.0 * depth + p.x * 2.4 - phase);
    float w2 = cos(p.y * 17.5 * depth - p.x * 3.6 + phase + 0.8);
    float w3 = sin(p.y * 28.0 * depth + p.x * 5.2 - 2.0 * phase + 1.5);
    float w4 = cos(p.y * 42.0 * depth - p.x * 8.5 + 2.0 * phase - 0.6);

    float swell = 0.5 + 0.5 * (0.40 * w1 + 0.28 * w2 + 0.20 * w3 + 0.12 * w4);
    // Wider, softer ridge/shimmer bands than the original cut (DEC-04 worst-case
    // peak luminance is unchanged by this: crestCap stays hard-clamped below,
    // only the AREA of the lagoon showing near-peak glow increases).
    float ridge = pow(clamp((swell - 0.30) / 0.70, 0.0, 1.0), 1.4);
    float shimmer = pow(clamp((swell - 0.46) / 0.54, 0.0, 1.0), 1.6);

    // Vertical moonlight reflection column dancing softly across the lagoon center
    float moonColumn = exp(-pow(p.x * 2.35, 2.0)) *
                       smoothstep(0.04, 0.28, uv.y) *
                       (1.0 - smoothstep(0.68, 0.98, uv.y));
    float sideGlow = exp(-pow((uv.y - 0.44) * 2.6, 2.0)) *
                     exp(-pow(p.x * 1.15, 2.0));

    // Strictly cool midnight-blue / slate-ivory palette (zero orange, gold, or violet)
    vec3 obsidian = vec3(0.02353, 0.03529, 0.05098);  // #06090D deep troughs
    vec3 deep = vec3(0.05490, 0.07059, 0.09020);      // #0E1217
    vec3 mid = vec3(0.08627, 0.15686, 0.24314);       // #16283E
    vec3 slate = vec3(0.14902, 0.27059, 0.42353);     // #26456C
    vec3 crestCap = vec3(0.30588, 0.40784, 0.51765);  // #4E6884 (rel lum <= 0.1319)

    vec3 col = mix(obsidian, deep, clamp(swell * 0.85, 0.0, 1.0));
    col = mix(col, mid, clamp((ridge * 0.72 + sideGlow * 0.35) * intensity, 0.0, 1.0));
    col = mix(col, slate, clamp((ridge * (0.45 + 0.55 * moonColumn) + sideGlow * 0.25) * intensity, 0.0, 1.0));
    col = mix(col, crestCap, clamp((shimmer * (0.55 + 0.75 * moonColumn)) * intensity, 0.0, 1.0));

    // Mathematical hard clamp: RGB never exceeds #4E6884
    col = clamp(col, obsidian, crestCap);
    fragColor = vec4(col, 1.0);
}
