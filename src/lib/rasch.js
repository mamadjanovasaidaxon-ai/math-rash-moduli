function sigmoid(x) {
  if (x >= 0) {
    const z = Math.exp(-x);
    return 1 / (1 + z);
  } else {
    const z = Math.exp(x);
    return z / (1 + z);
  }
}

export function estimateThetaMLE(u, b) {
  let theta = 0.0;
  const maxIter = 30;

  for (let it = 0; it < maxIter; it++) {
    let g = 0.0;
    let h = 0.0;
    for (let i = 0; i < u.length; i++) {
      const p = sigmoid(theta - b[i]);
      g += (u[i] - p);
      h -= (p * (1 - p));
    }
    if (Math.abs(h) < 1e-9) break;

    const step = g / h;
    theta -= step;

    if (theta > 6) theta = 6;
    if (theta < -6) theta = -6;

    if (Math.abs(step) < 1e-4) break;
  }
  return theta;
}

export function thetaToScore(theta) {
  let s = 50 + 10 * theta;
  if (s < 0) s = 0;
  if (s > 100) s = 100;
  return s;
}

// Temporary: without population norm, use logistic CDF as a smooth "percentile-like" score.
export function thetaToPseudoPercentile(theta) {
  const p = 1 / (1 + Math.exp(-theta));
  return p * 100;
}
