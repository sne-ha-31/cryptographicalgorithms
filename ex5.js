
<script>
  function power(base, exp, mod) {
    let res = 1n;
    base = BigInt(base) % BigInt(mod);
    exp = BigInt(exp);
    mod = BigInt(mod);
    while (exp > 0n) {
      if (exp % 2n === 1n) res = (res * base) % mod;
      base = (base * base) % mod;
      exp /= 2n;
    }
    return res;
  }

  function modInverse(e, phi) {
    let m0 = phi, x0 = 0n, x1 = 1n, t, q;
    if (phi === 1n) return 0n;
    while (e > 1n) {
      q = e / phi; t = phi; phi = e % phi; e = t;
      t = x0; x0 = x1 - q * x0; x1 = t;
    }
    return x1 < 0n ? x1 + m0 : x1;
  }

  function c(v) { return `<code>${v}</code>`; }

  function makeStep(n, html) {
    return `<div class="step"><span class="step-n">${n}.</span><span class="step-text">${html}</span></div>`;
  }

  function runRSA() {
    const p = BigInt(document.getElementById('rsa-p').value);
    const q = BigInt(document.getElementById('rsa-q').value);
    const e = BigInt(document.getElementById('rsa-e').value);
    const M = BigInt(document.getElementById('rsa-m').value);

    const n = p * q;
    const phi = (p - 1n) * (q - 1n);
    const d = modInverse(e, phi);
    const C = power(M, e, n);
    const dec = power(C, d, n);

    document.getElementById('rsa-steps').innerHTML =
      makeStep(1, `Compute ${c('n')} = p × q = ${c(p)} × ${c(q)} = ${c(n)}`) +
      makeStep(2, `Compute ${c('φ(n)')} = (p−1)(q−1) = ${c(p-1n)} × ${c(q-1n)} = ${c(phi)}`) +
      makeStep(3, `Find private key ${c('d')} ≡ e⁻¹ mod φ(n) → ${c(d)}`) +
      makeStep(4, `Encrypt: C = M<sup>e</sup> mod n = ${c(M)}<sup>${e}</sup> mod ${c(n)} = ${c(C)}`) +
      makeStep(5, `Decrypt: M = C<sup>d</sup> mod n = ${c(C)}<sup>${d}</sup> mod ${c(n)} = ${c(dec)}`);

    document.getElementById('rsa-result').innerHTML = `
      <div class="result-box result-box-blue">
        <div>
          <div class="result-label">Ciphertext</div>
          <div class="result-val result-val-blue">${C}</div>
        </div>
        <div>
          <div class="result-label">Decrypted</div>
          <div class="result-val result-val-blue">${dec}</div>
        </div>
      </div>`;

    document.getElementById('rsa-out').classList.add('show');
  }

  function runDH() {
    const P = BigInt(document.getElementById('dh-p').value);
    const G = BigInt(document.getElementById('dh-g').value);
    const a = BigInt(document.getElementById('dh-a').value);
    const b = BigInt(document.getElementById('dh-b').value);

    const A = power(G, a, P);
    const B = power(G, b, P);
    const sA = power(B, a, P);
    const sB = power(A, b, P);
    const match = sA === sB;

    document.getElementById('dh-steps').innerHTML =
      makeStep(1, `Alice: ${c('A')} = G<sup>a</sup> mod P = ${c(G)}<sup>${a}</sup> mod ${c(P)} = ${c(A)}`) +
      makeStep(2, `Bob: ${c('B')} = G<sup>b</sup> mod P = ${c(G)}<sup>${b}</sup> mod ${c(P)} = ${c(B)}`) +
      makeStep(3, `Alice's secret = B<sup>a</sup> mod P = ${c(B)}<sup>${a}</sup> mod ${c(P)} = ${c(sA)}`) +
      makeStep(4, `Bob's secret = A<sup>b</sup> mod P = ${c(A)}<sup>${b}</sup> mod ${c(P)} = ${c(sB)}`);

    document.getElementById('dh-result').innerHTML = `
      <div class="result-box result-box-green">
        <div>
          <div class="result-label">Shared Secret</div>
          <div class="result-val result-val-green">${sA}</div>
        </div>
        <span class="verify ${match ? 'verify-ok' : 'verify-fail'}">${match ? '✓ Keys Match' : '✗ Mismatch'}</span>
      </div>`;

    document.getElementById('dh-out').classList.add('show');
  }