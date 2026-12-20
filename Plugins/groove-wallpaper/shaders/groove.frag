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
} ubuf;

const vec3 ink = vec3(0.026, 0.015, 0.085);
const vec3 cobalt = vec3(0.035, 0.105, 0.97);
const vec3 pink = vec3(1.0, 0.04, 0.56);
const vec3 fire = vec3(1.0, 0.18, 0.025);

float glow(float d) {
    return exp2(-d * d);
}

// Offset the three reflections across a crease, like light through an oil film.
vec3 prism(float d, float spread) {
    vec3 band = d + vec3(-spread, 0.0, spread);
    return exp2(-band * band);
}

vec3 fold(float d, float x, float t) {
    float flare = glow(3.7 * x + 1.8 * sin(5.0 * t));
    float sheen = 0.5 + 0.5 * sin(6.0 * x - 7.0 * t);
    float echo = d + 5.2 + 1.8 * sin(4.0 * x + 3.0 * t);
    vec3 light = mix(cobalt, pink, sheen) * glow((d - 4.7) * 0.53) * 0.6;
    light += mix(pink, fire, sheen) * glow((d - 7.5) * 0.58) * (0.32 - 0.22 * sheen);
    light += fire * glow((d - 1.6) * 1.1) * (0.25 + 0.6 * sheen);
    light += mix(pink, cobalt, sheen) * glow((d + 2.4) * 0.68) * 0.65;
    light += prism(0.82 * echo, 1.1) * (0.08 + 0.42 * sheen);
    light += prism(d / (0.52 + 0.6 * flare), 0.25 + sheen) *
             mix(vec3(1.0, 0.28, 0.54), vec3(1.28, 1.1, 0.9), flare);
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
    float warmth = smoothstep(-0.2, 0.56, sweep + 0.28 * sin(3.5 * y - 4.0 * t));

    // Broad pools of reflected stage light between the two dark folds.
    float ruby = 0.5 + 0.5 * sin(4.0 * x + 6.0 * y + 3.0 * t);
    vec3 color = mix(ink, vec3(0.65 + 0.28 * ruby, 0.045, 0.11), warmth);
    color += cobalt * glow(3.8 * sweep + 0.7) * (0.55 + 0.37 * cos(6.2 * y + 5.0 * t));
    color += fire * glow(6.5 * sweep - 0.45) * (0.55 + 0.42 * sin(7.0 * y + 3.0 * t));
    color += vec3(0.23, 0.28, 0.01) * glow(6.6 * lower + 2.4) * warmth;
    float pool = upper + 0.21 + 0.11 * sin(4.0 * x + 5.0 * t);
    color = mix(color, mix(cobalt, pink, smoothstep(-0.3, 0.5, x)), glow(6.8 * pool) * 0.85);
    color += prism(19.0 * pool - 0.8, 1.35) * glow(4.0 * x - 1.3 * sin(7.0 * t)) * 0.69;
    color += prism(12.0 * lower + 2.9, 1.25) * glow(5.0 * x + 1.2 + sin(4.0 * t)) * 0.8;

    float base = lower / (0.019 + 0.013 * sin(4.0 * x - 3.0 * t - 0.62));
    float crest = upper / (0.018 + 0.013 * sin(5.2 * x + 4.0 * t));
    vec3 shadow = ink + vec3(0.42, 0.008, 0.05) * glow(7.0 * lower - 1.6 + sin(3.0 * x + t));
    color = mix(color, shadow, smoothstep(-0.18, 0.01, lower));
    color = mix(color, ink + 0.24 * cobalt * glow(7.0 * upper - 1.3), smoothstep(-0.12, 0.03, upper));
    color += fold(base, x + 0.25, t);
    color += fold(crest, x - 0.33, -t) * 0.87;

    // Static grain breaks up banding without temporal noise.
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))));
    color = color * ubuf.brightness + (grain - 0.5) * 0.025;
    fragColor = vec4(clamp(color, 0.0, 1.0), 1.0) * ubuf.qt_Opacity;
}
