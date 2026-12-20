#version 450

layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float aspect;
    float phase;
    float brightness;
    float zoom;
#ifdef GROOVE_COLOR
    vec4 shadowColor;
    vec4 reflectionColor;
    vec4 rimColor;
#endif
} ubuf;

float glow(float d) {
    return exp2(-d * d);
}

// A silver edge in the crease, with softer reflections on either side.
float fold(float d, float x, float t) {
    float flare = glow(3.7 * x + 1.8 * sin(5.0 * t));
    float sheen = 0.5 + 0.5 * sin(6.0 * x - 7.0 * t);
    float echo = d + 5.2 + 1.8 * sin(4.0 * x + 3.0 * t);
    float light = glow(d / (0.55 + 0.82 * flare)) * (0.45 + 0.58 * flare);
    light += glow((d - 1.6) * 1.25) * (0.06 + 0.24 * sheen);
    light += glow((d - 4.7) * 0.53) * (0.05 + 0.14 * sheen);
    light += glow((d + 2.4) * 0.68) * (0.28 - 0.22 * sheen);
    light += glow(0.82 * echo) * (0.04 + 0.31 * sheen);
    return light;
}

void main() {
    vec2 p = qt_TexCoord0 - 0.5;
    float aspect = max(ubuf.aspect, 0.001);
    if (aspect < 1.0) {
        p = vec2(p.y, -p.x);
        aspect = 1.0 / aspect;
    }
    p *= vec2(aspect, 1.0) / ubuf.zoom;
    float t = ubuf.phase * 6.28318530718;

    // Warp the whole surface first so adjacent highlights roll together.
    p.x += 0.14 * sin(4.2 * p.y + 3.0 * t) + 0.09 * sin(3.4 * p.x - 5.0 * t);
    p.y += 0.10 * sin(3.1 * p.x - 4.0 * t + 2.6 * p.y);
    p += 0.045 * sin(6.3 * p.yx + 3.2 * p + vec2(7.0, -6.0) * t);

    float x = p.x;
    float y = p.y;
    float lower = y - 0.27 - 0.20 * sin(3.1 * x + 2.0 * t) - 0.09 * sin(5.0 * t);
    float upper = -y - 0.40 + 0.12 * cos(4.3 * x - 3.0 * t) + 0.09 * sin(4.0 * t);
    float sweep = x + 0.44 + 0.21 * cos(5.8 * y + 2.0 * t) + 0.14 * sin(3.0 * t);
    float facing = smoothstep(-0.2, 0.56, sweep + 0.28 * sin(3.5 * y - 4.0 * t));

    // Broad reflections roll through the dark satin between the folds.
    float light = 0.012 + facing * (0.12 + 0.09 * sin(4.0 * x + 6.0 * y + 3.0 * t));
    light += glow(3.8 * sweep + 0.7) * (0.12 + 0.10 * cos(6.2 * y + 5.0 * t));
    light += glow(6.5 * sweep - 0.45) * (0.17 + 0.15 * sin(7.0 * y + 3.0 * t));
    light += glow(6.6 * lower + 2.4) * facing * 0.21;
    float pool = upper + 0.21 + 0.11 * sin(4.0 * x + 5.0 * t);
    light *= 1.0 - 0.72 * glow(6.8 * pool);
    light += glow(14.0 * pool - 0.7) * glow(4.0 * x - 1.3 * sin(7.0 * t)) * 0.59;
    light += glow(10.0 * lower + 2.4) * glow(5.0 * x + 1.2 + sin(4.0 * t)) * 0.48;

    float base = lower / (0.019 + 0.013 * sin(4.0 * x - 3.0 * t - 0.62));
    float crest = upper / (0.018 + 0.013 * sin(5.2 * x + 4.0 * t));
    float shadow = 0.08 * glow(7.0 * lower - 1.6 + sin(3.0 * x + t));
    light = mix(light, shadow, smoothstep(-0.18, 0.01, lower));
    light = mix(light, 0.06 * glow(7.0 * upper - 1.3), smoothstep(-0.12, 0.03, upper));
    light += fold(base, x + 0.25, t);
    light += fold(crest, x - 0.33, -t) * 0.87;

    // Static grain breaks up banding without temporal noise.
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))));
#ifdef GROOVE_COLOR
    // Let the two sides catch different lights, with a third hue along the creases.
    float angle = 0.5 + 0.5 * sin(4.0 * x + 5.0 * y + 3.0 * t);
    vec3 surface = mix(ubuf.shadowColor.rgb, ubuf.reflectionColor.rgb, facing);
    float rim = glow(pool * 8.0) + glow(base * 0.28) + glow(crest * 0.28);
    vec3 tint = mix(surface, ubuf.rimColor.rgb, min(1.0, rim * (0.45 + 0.55 * angle)));
    vec3 color = tint * (1.0 - exp2(-5.0 * light));
    color = mix(color, ubuf.rimColor.rgb, 0.45 * smoothstep(0.25, 0.7, light));
    color = mix(color, vec3(1.0), smoothstep(0.52, 1.08, light));
    color = color * ubuf.brightness + (grain - 0.5) * 0.012;
    fragColor = vec4(clamp(color, 0.0, 1.0), 1.0) * ubuf.qt_Opacity;
#else
    light = light * ubuf.brightness + (grain - 0.5) * 0.012;
    fragColor = vec4(vec3(clamp(light, 0.0, 1.0)), 1.0) * ubuf.qt_Opacity;
#endif
}
