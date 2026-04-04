use std::fmt::Write;
use wasm_bindgen::prelude::*;

fn normalize_progress(p: f64) -> f64 {
    ((p % 1.0) + 1.0) % 1.0
}

#[wasm_bindgen]
pub fn compute_detail_scale(time: f64, phase_offset: f64, pulse_duration_ms: f64) -> f64 {
    let pulse_progress =
        ((time + phase_offset * pulse_duration_ms) % pulse_duration_ms) / pulse_duration_ms;
    let pulse_angle = pulse_progress * std::f64::consts::TAU;
    0.52 + ((pulse_angle + 0.55).sin() + 1.0) / 2.0 * 0.48
}

#[wasm_bindgen]
pub fn compute_rotation(
    time: f64,
    phase_offset: f64,
    rotation_duration_ms: f64,
    rotate: bool,
) -> f64 {
    if !rotate {
        return 0.0;
    }
    -(((time + phase_offset * rotation_duration_ms) % rotation_duration_ms)
        / rotation_duration_ms)
        * 360.0
}

fn curve_point(curve_id: u32, params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    match curve_id {
        0 | 1 | 2 => custom_rose(params, progress, detail_scale),
        3 => rose_orbit(params, progress, detail_scale),
        4 => rose_curve_k_with_scale(params, progress, detail_scale, params[4].round() as i32, params[5]),
        5 => rose_curve_k_with_scale(params, progress, detail_scale, 2, params[4]),
        6 => rose_curve_k_with_scale(params, progress, detail_scale, 3, params[4]),
        7 => rose_curve_k_with_scale(params, progress, detail_scale, 4, params[4]),
        8 => lissajous(params, progress, detail_scale),
        9 => lemniscate(params, progress, detail_scale),
        10 => hypotrochoid(params, progress, detail_scale),
        11 | 12 | 13 | 14 => spiral_petal(params, progress, detail_scale),
        15 => butterfly(params, progress, detail_scale),
        16 => cardioid_glow(params, progress, detail_scale),
        17 => cardioid_heart(params, progress, detail_scale),
        18 => heart_wave(params, progress, detail_scale),
        19 => spiral_search(params, progress, detail_scale),
        20 => fourier_flow(params, progress, detail_scale),
        21 => epitrochoid(params, progress, detail_scale),
        22 => astroid(params, progress, detail_scale),
        23 => deltoid(params, progress, detail_scale),
        24 => nephroid(params, progress, detail_scale),
        25 => limacon(params, progress, detail_scale),
        26 => superellipse(params, progress, detail_scale),
        27 => cassini_oval(params, progress, detail_scale),
        28 => sin_rose(params, progress, detail_scale),
        29 => artemis_trajectory(params, progress, detail_scale),
        _ => (50.0, 50.0),
    }
}

#[wasm_bindgen]
pub fn build_path_string(
    curve_id: u32,
    params: &[f64],
    detail_scale: f64,
    steps: u32,
) -> String {
    let mut s = String::with_capacity((steps as usize + 1) * 20);
    for i in 0..=steps {
        let progress = i as f64 / steps as f64;
        let (x, y) = curve_point(curve_id, params, progress, detail_scale);
        if i == 0 {
            let _ = write!(s, "M {:.2} {:.2}", x, y);
        } else {
            let _ = write!(s, " L {:.2} {:.2}", x, y);
        }
    }
    s
}

#[wasm_bindgen]
pub fn compute_particles(
    curve_id: u32,
    params: &[f64],
    progress: f64,
    detail_scale: f64,
    particle_count: u32,
    trail_span: f64,
) -> Vec<f64> {
    let n = particle_count as usize;
    let mut out = Vec::with_capacity(n * 4);
    for i in 0..n {
        let tail_offset = if n > 1 { i as f64 / (n - 1) as f64 } else { 0.0 };
        let p = normalize_progress(progress - tail_offset * trail_span);
        let (x, y) = curve_point(curve_id, params, p, detail_scale);
        let fade = (1.0 - tail_offset).powf(0.56);
        out.push(x);
        out.push(y);
        out.push(0.9 + fade * 2.7);
        out.push(0.04 + fade * 0.96);
    }
    out
}

// params: [baseRadius, detailAmplitude, petalCount, curveScale]
fn custom_rose(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let petals = params[2].round();
    let x = params[0] * t.cos() - params[1] * detail_scale * (petals * t).cos();
    let y = params[0] * t.sin() - params[1] * detail_scale * (petals * t).sin();
    (50.0 + x * params[3], 50.0 + y * params[3])
}

// params: [orbitRadius, detailAmplitude, petalCount, curveScale]
fn rose_orbit(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let k = params[2].round();
    let r = params[0] - params[1] * detail_scale * (k * t).cos();
    (50.0 + t.cos() * r * params[3], 50.0 + t.sin() * r * params[3])
}

// curve 4: params [roseA, roseABoost, roseBreathBase, roseBreathBoost, roseK, roseScale]
// curves 5/6/7: params [roseA, roseABoost, roseBreathBase, roseBreathBoost, roseScale], k hardcoded
fn rose_curve_k_with_scale(
    params: &[f64],
    progress: f64,
    detail_scale: f64,
    k: i32,
    scale: f64,
) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let a = params[0] + detail_scale * params[1];
    let r = a * (params[2] + detail_scale * params[3]) * (k as f64 * t).cos();
    (50.0 + t.cos() * r * scale, 50.0 + t.sin() * r * scale)
}

// params: [lissajousAmp, lissajousAmpBoost, lissajousAX, lissajousBY, lissajousPhase, lissajousYScale]
fn lissajous(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let amp = params[0] + detail_scale * params[1];
    let ax = params[2].round();
    let by = params[3].round();
    (
        50.0 + (ax * t + params[4]).sin() * amp,
        50.0 + (by * t).sin() * (amp * params[5]),
    )
}

// params: [lemniscateA, lemniscateBoost]
fn lemniscate(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let scale = params[0] + detail_scale * params[1];
    let denom = 1.0 + t.sin().powi(2);
    (
        50.0 + scale * t.cos() / denom,
        50.0 + scale * t.sin() * t.cos() / denom,
    )
}

// params: [spiroR, spiror, spirorBoost, spirod, spirodBoost, spiroScale]
fn hypotrochoid(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let big_r = params[0];
    let r = params[1] + detail_scale * params[2];
    let d = params[3] + detail_scale * params[4];
    let ratio = (big_r - r) / r;
    let x = (big_r - r) * t.cos() + d * (ratio * t).cos();
    let y = (big_r - r) * t.sin() - d * (ratio * t).sin();
    (50.0 + x * params[5], 50.0 + y * params[5])
}

// params: [spiralR, spiralr, spirald, spiralScale, spiralBreath]
fn spiral_petal(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let big_r = params[0];
    let r = params[1];
    let d = params[2] + detail_scale * 0.25;
    let ratio = (big_r - r) / r;
    let base_x = (big_r - r) * t.cos() + d * (ratio * t).cos();
    let base_y = (big_r - r) * t.sin() - d * (ratio * t).sin();
    let scale = params[3] + detail_scale * params[4];
    (50.0 + base_x * scale, 50.0 + base_y * scale)
}

// params: [butterflyTurns, butterflyScale, butterflyPulse, butterflyCosWeight, butterflyPower]
fn butterfly(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::PI * params[0];
    let s = t.cos().exp()
        - params[3] * (4.0 * t).cos()
        - (t / 12.0).sin().powi(params[4].round() as i32);
    let scale = params[1] + detail_scale * params[2];
    (50.0 + t.sin() * s * scale, 50.0 + t.cos() * s * scale)
}

// params: [cardioidA, cardioidPulse, cardioidScale]
fn cardioid_glow(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let a = params[0] + detail_scale * params[1];
    let r = a * (1.0 - t.cos());
    (50.0 + t.cos() * r * params[2], 50.0 + t.sin() * r * params[2])
}

// params: [cardioidA, cardioidPulse, cardioidScale]
fn cardioid_heart(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let a = params[0] + detail_scale * params[1];
    let r = a * (1.0 + t.cos());
    let base_x = t.cos() * r;
    let base_y = t.sin() * r;
    (50.0 - base_y * params[2], 50.0 - base_x * params[2])
}

// params: [heartWaveB, heartWaveRoot, heartWaveAmp, heartWaveScaleX, heartWaveScaleY]
fn heart_wave(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let x_limit = params[1].sqrt();
    let x = -x_limit + progress * x_limit * 2.0;
    let safe_root = (params[1] - x * x).max(0.0);
    let wave = params[2] * safe_root.sqrt() * (params[0] * std::f64::consts::PI * x).sin();
    let curve_y = x.abs().powf(2.0 / 3.0);
    let y = curve_y + wave;
    let scale_y = params[4] + detail_scale * 1.5;
    (50.0 + x * params[3], 18.0 + (1.75 - y) * scale_y)
}

// params: [searchTurns, searchBaseRadius, searchRadiusAmp, searchPulse, searchScale]
fn spiral_search(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let angle = t * params[0];
    let radius = params[1] + (1.0 - t.cos()) * (params[2] + detail_scale * params[3]);
    (
        50.0 + angle.cos() * radius * params[4],
        50.0 + angle.sin() * radius * params[4],
    )
}

// params: [fourierX1, fourierX3, fourierX5, fourierY1, fourierY2, fourierY4, fourierMixBase, fourierMixPulse]
fn fourier_flow(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let mix = params[6] + detail_scale * params[7];
    let x = params[0] * t.cos()
        + params[1] * (3.0 * t + 0.6 * mix).cos()
        + params[2] * (5.0 * t - 0.4).sin();
    let y = params[3] * t.sin()
        + params[4] * (2.0 * t + 0.25).sin()
        - params[5] * (4.0 * t - 0.5 * mix).cos();
    (50.0 + x, 50.0 + y)
}

// Find how many revolutions of t the epitrochoid needs to close.
// The curve closes when (R+r)/r * q is an integer.
fn epitrochoid_loops(big_r: f64, r: f64) -> u32 {
    let ratio = (big_r + r) / r;
    for q in 1..=20u32 {
        let product = ratio * q as f64;
        if (product - product.round()).abs() < 0.01 {
            return q;
        }
    }
    10
}

// params: [epiR, epir, epid, epiScale, epiPulse]
fn epitrochoid(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let big_r = params[0];
    let r = params[1];
    let d = params[2] + detail_scale * params[4];
    let loops = epitrochoid_loops(big_r, r);
    let t = progress * std::f64::consts::TAU * loops as f64;
    let sum = big_r + r;
    let ratio = sum / r;
    let x = sum * t.cos() - d * (ratio * t).cos();
    let y = sum * t.sin() - d * (ratio * t).sin();
    (50.0 + x * params[3], 50.0 + y * params[3])
}

// params: [astroidA, astroidPulse, astroidScale]
fn astroid(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let a = params[0] + detail_scale * params[1];
    let x = a * t.cos().powi(3);
    let y = a * t.sin().powi(3);
    (50.0 + x * params[2], 50.0 + y * params[2])
}

// params: [deltoidA, deltoidPulse, deltoidScale]
fn deltoid(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let a = params[0] + detail_scale * params[1];
    let x = 2.0 * a * t.cos() + a * (2.0 * t).cos();
    let y = 2.0 * a * t.sin() - a * (2.0 * t).sin();
    (50.0 + x * params[2], 50.0 + y * params[2])
}

// params: [nephroidA, nephroidPulse, nephroidScale]
fn nephroid(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let a = params[0] + detail_scale * params[1];
    let x = 3.0 * a * t.cos() - a * (3.0 * t).cos();
    let y = 3.0 * a * t.sin() - a * (3.0 * t).sin();
    (50.0 + x * params[2], 50.0 + y * params[2])
}

// params: [limaconA, limaconB, limaconPulse, limaconScale]
fn limacon(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let b = params[1] + detail_scale * params[2];
    let r = params[0] + b * t.cos();
    (50.0 + t.cos() * r * params[3], 50.0 + t.sin() * r * params[3])
}

// params: [superA, superN, superPulse, superScale]
// Polar form: r(θ) = a / (|cos θ|^n + |sin θ|^n)^(1/n), then x = r cos θ, y = r sin θ
// Avoids sign-flip discontinuities of the signed-power parametrization
fn superellipse(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let theta = progress * std::f64::consts::TAU;
    let a = params[0] + detail_scale * params[2];
    let n = params[1];
    let cos_t = theta.cos();
    let sin_t = theta.sin();
    let denom = (cos_t.abs().powf(n) + sin_t.abs().powf(n)).powf(1.0 / n);
    let r = if denom > 1e-12 { a / denom } else { a };
    (50.0 + r * cos_t * params[3], 50.0 + r * sin_t * params[3])
}

// params: [cassiniA, cassiniB, cassiniPulse, cassiniScale]
fn cassini_oval(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let a = params[0];
    let b = params[1] + detail_scale * params[2];
    let a2 = a * a;
    let a4 = a2 * a2;
    let b4 = b * b * b * b;
    let cos2t = (2.0 * t).cos();
    let r2 = a2 * cos2t + (a4 * cos2t * cos2t + b4 - a4).max(0.0).sqrt();
    let r = r2.max(0.0).sqrt();
    (50.0 + t.cos() * r * params[3], 50.0 + t.sin() * r * params[3])
}

// params: [sinRoseA, sinRoseABoost, sinRoseK, sinRoseScale]
fn sin_rose(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let t = progress * std::f64::consts::TAU;
    let a = params[0] + detail_scale * params[1];
    let k = params[2].round();
    let r = a * (k * t).sin();
    (50.0 + t.cos() * r * params[3], 50.0 + t.sin() * r * params[3])
}

// params: [scale, asymmetry, tilt, breath, perturb, harmonics]
// Artemis II free-return trajectory: asymmetric lemniscate base +
// N gravitational perturbation harmonics computed per point.
fn artemis_trajectory(params: &[f64], progress: f64, detail_scale: f64) -> (f64, f64) {
    let scale = params[0] + detail_scale * params[3];
    let asymmetry = params[1];
    let tilt = params[2];
    let perturb = params[4];
    let harmonics = (params[5].round() as u32).max(1);

    let t = progress * std::f64::consts::TAU;

    // Asymmetric Bernoulli lemniscate: large Earth-side arc, tight lunar loop
    let sin_t = t.sin();
    let cos_t = t.cos();
    let denom = 1.0 + sin_t * sin_t;
    let asym = 1.0 + asymmetry * cos_t;

    let mut bx = cos_t / denom * asym * scale;
    let mut by = sin_t * cos_t / denom * asym * scale;

    // Gravitational perturbation harmonics (simulate multi-body effects)
    for k in 2..=(harmonics + 1) {
        let kf = k as f64;
        let amp = perturb * scale / (kf * kf);
        bx += amp * (kf * t + kf * 0.3).cos();
        by += amp * (kf * t + kf * 0.7).sin();
    }

    // Apply trajectory tilt
    let cos_tilt = tilt.cos();
    let sin_tilt = tilt.sin();
    let x = bx * cos_tilt - by * sin_tilt;
    let y = bx * sin_tilt + by * cos_tilt;

    (50.0 + x, 50.0 + y)
}
