
<script>

function toHex(bytes) {
  return Array.from(bytes).map(b => b.toString(16).padStart(2,'0')).join('');
}

function toBin(byte) {
  return byte.toString(2).padStart(8,'0');
}

function strToBytes(str) {
  return new TextEncoder().encode(str);
}

function bytesToStr(bytes) {
  try { return new TextDecoder().decode(bytes); } catch { return ''; }
}

function makeStep(n, html) {
  return `<div class="step"><span class="step-n">${n}.</span><span class="step-text">${html}</span></div>`;
}

function dc(v, cls) {
  return `<code class="${cls}">${v}</code>`;
}

function showError(containerId, msg) {
  document.getElementById(containerId).innerHTML = `<div class="error-box">${msg}</div>`;
  document.getElementById(containerId.replace('-result','-out').replace('-steps','-out')).classList.add('show');
}

// DES IMPLEMENTATION

const IP = [58,50,42,34,26,18,10,2,60,52,44,36,28,20,12,4,
            62,54,46,38,30,22,14,6,64,56,48,40,32,24,16,8,
            57,49,41,33,25,17,9,1,59,51,43,35,27,19,11,3,
            61,53,45,37,29,21,13,5,63,55,47,39,31,23,15,7];

const IP_INV = [40,8,48,16,56,24,64,32,39,7,47,15,55,23,63,31,
               38,6,46,14,54,22,62,30,37,5,45,13,53,21,61,29,
               36,4,44,12,52,20,60,28,35,3,43,11,51,19,59,27,
               34,2,42,10,50,18,58,26,33,1,41,9,49,17,57,25];

const E = [32,1,2,3,4,5,4,5,6,7,8,9,8,9,10,11,
           12,13,12,13,14,15,16,17,16,17,18,19,20,21,20,21,
           22,23,24,25,24,25,26,27,28,29,28,29,30,31,32,1];

const P_BOX = [16,7,20,21,29,12,28,17,1,15,23,26,5,18,31,10,
               2,8,24,14,32,27,3,9,19,13,30,6,22,11,4,25];

const PC1 = [57,49,41,33,25,17,9,1,58,50,42,34,26,18,10,2,59,51,43,35,27,19,
             11,3,60,52,44,36,63,55,47,39,31,23,15,7,62,54,46,38,30,22,14,6,
             61,53,45,37,29,21,13,5,28,20,12,4];

const PC2 = [14,17,11,24,1,5,3,28,15,6,21,10,23,19,12,4,26,8,16,7,27,20,13,2,
             41,52,31,37,47,55,30,40,51,45,33,48,44,49,39,56,34,53,46,42,50,36,29,32];

const SHIFTS = [1,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1];

const S = [
  [[14,4,13,1,2,15,11,8,3,10,6,12,5,9,0,7],[0,15,7,4,14,2,13,1,10,6,12,11,9,5,3,8],[4,1,14,8,13,6,2,11,15,12,9,7,3,10,5,0],[15,12,8,2,4,9,1,7,5,11,3,14,10,0,6,13]],
  [[15,1,8,14,6,11,3,4,9,7,2,13,12,0,5,10],[3,13,4,7,15,2,8,14,12,0,1,10,6,9,11,5],[0,14,7,11,10,4,13,1,5,8,12,6,9,3,2,15],[13,8,10,1,3,15,4,2,11,6,7,12,0,5,14,9]],
  [[10,0,9,14,6,3,15,5,1,13,12,7,11,4,2,8],[13,7,0,9,3,4,6,10,2,8,5,14,12,11,15,1],[13,6,4,9,8,15,3,0,11,1,2,12,5,10,14,7],[1,10,13,0,6,9,8,7,4,15,14,3,11,5,2,12]],
  [[7,13,14,3,0,6,9,10,1,2,8,5,11,12,4,15],[13,8,11,5,6,15,0,3,4,7,2,12,1,10,14,9],[10,6,9,0,12,11,7,13,15,1,3,14,5,2,8,4],[3,15,0,6,10,1,13,8,9,4,5,11,12,7,2,14]],
  [[2,12,4,1,7,10,11,6,8,5,3,15,13,0,14,9],[14,11,2,12,4,7,13,1,5,0,15,10,3,9,8,6],[4,2,1,11,10,13,7,8,15,9,12,5,6,3,0,14],[11,8,12,7,1,14,2,13,6,15,0,9,10,4,5,3]],
  [[12,1,10,15,9,2,6,8,0,13,3,4,14,7,5,11],[10,15,4,2,7,12,9,5,6,1,13,14,0,11,3,8],[9,14,15,5,2,8,12,3,7,0,4,10,1,13,11,6],[4,3,2,12,9,5,15,10,11,14,1,7,6,0,8,13]],
  [[4,11,2,14,15,0,8,13,3,12,9,7,5,10,6,1],[13,0,11,7,4,9,1,10,14,3,5,12,2,15,8,6],[1,4,11,13,12,3,7,14,10,15,6,8,0,5,9,2],[6,11,13,8,1,4,10,7,9,5,0,15,14,2,3,12]],
  [[13,2,8,4,6,15,11,1,10,9,3,14,5,0,12,7],[1,15,13,8,10,3,7,4,12,5,6,11,0,14,9,2],[7,11,4,1,9,12,14,2,0,6,10,13,15,3,5,8],[2,1,14,7,4,10,8,13,15,12,9,0,3,5,6,11]]
];

function permute(bits, table) {
  return table.map(i => bits[i - 1]);
}

function bytesToBits(bytes) {
  const bits = [];
  for (const b of bytes) for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1);
  return bits;
}

function bitsToBytes(bits) {
  const bytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    bytes.push(b);
  }
  return new Uint8Array(bytes);
}

function bitsToHex(bits) {
  return toHex(bitsToBytes(bits));
}

function leftShift(arr, n) {
  return [...arr.slice(n), ...arr.slice(0, n)];
}

function xorBits(a, b) { return a.map((v, i) => v ^ b[i]); }

function desGenerateSubkeys(keyBits) {
  const permuted = permute(keyBits, PC1);
  let C = permuted.slice(0, 28);
  let D = permuted.slice(28, 56);
  const subkeys = [];
  for (let i = 0; i < 16; i++) {
    C = leftShift(C, SHIFTS[i]);
    D = leftShift(D, SHIFTS[i]);
    subkeys.push(permute([...C, ...D], PC2));
  }
  return subkeys;
}

function desFeistel(R, K) {
  const expanded = permute(R, E);
  const xored = xorBits(expanded, K);
  let result = [];
  for (let i = 0; i < 8; i++) {
    const block = xored.slice(i * 6, i * 6 + 6);
    const row = (block[0] << 1) | block[5];
    const col = (block[1] << 3) | (block[2] << 2) | (block[3] << 1) | block[4];
    const val = S[i][row][col];
    for (let b = 3; b >= 0; b--) result.push((val >> b) & 1);
  }
  return permute(result, P_BOX);
}

function desEncryptBlock(blockBytes, subkeys) {
  const bits = bytesToBits(blockBytes);
  const ip = permute(bits, IP);
  let L = ip.slice(0, 32);
  let R = ip.slice(32, 64);
  for (let i = 0; i < 16; i++) {
    const newR = xorBits(L, desFeistel(R, subkeys[i]));
    L = R;
    R = newR;
  }
  return permute([...R, ...L], IP_INV);
}

function runDES() {
  const plainVal = document.getElementById('des-plain').value;
  const keyVal   = document.getElementById('des-key').value;
  const mode     = document.getElementById('des-mode').value;

  const stepsEl  = document.getElementById('des-steps');
  const resultEl = document.getElementById('des-result');
  const outEl    = document.getElementById('des-out');

  stepsEl.innerHTML = '';
  resultEl.innerHTML = '';

  if (plainVal.length !== 8) { stepsEl.innerHTML = `<div class="error-box">Plaintext must be exactly 8 characters.</div>`; outEl.classList.add('show'); return; }
  if (keyVal.length !== 8)   { stepsEl.innerHTML = `<div class="error-box">Key must be exactly 8 characters.</div>`; outEl.classList.add('show'); return; }

  const c = v => dc(v, 'des-code');

  const keyBytes   = strToBytes(keyVal);
  const keyBits    = bytesToBits(keyBytes);
  const subkeys    = desGenerateSubkeys(keyBits);
  const inputBytes = strToBytes(plainVal);
  const inputBits  = bytesToBits(inputBytes);

  let html = '';
  html += makeStep(1, `Input text → bytes: ${c(toHex(inputBytes))}`);
  html += makeStep(2, `Key → bytes: ${c(toHex(keyBytes))}`);

  const pc1bits = permute(keyBits, PC1);
  html += makeStep(3, `Apply PC-1 permutation to key (56 bits): ${c(bitsToHex(pc1bits))}`);
  html += makeStep(4, `Generate 16 round subkeys via left shifts + PC-2`);

  const ipBits = permute(inputBits, IP);
  html += makeStep(5, `Apply Initial Permutation (IP): ${c(bitsToHex(ipBits))}`);
  html += makeStep(6, `Split into L₀ = ${c(bitsToHex(ipBits.slice(0,32)))} and R₀ = ${c(bitsToHex(ipBits.slice(32)))}`);

  if (mode === 'encrypt') {
    let L = ipBits.slice(0, 32), R = ipBits.slice(32);
    for (let i = 0; i < 16; i++) {
      const f = desFeistel(R, subkeys[i]);
      const newR = xorBits(L, f);
      L = R; R = newR;
      if (i < 3 || i === 15)
        html += makeStep(7 + i, `Round ${i+1}: L${i+1} = ${c(bitsToHex(L))}  R${i+1} = ${c(bitsToHex(R))}`);
      else if (i === 3)
        html += makeStep(10, `Rounds 4–15: (intermediate rounds omitted for brevity)`);
    }
    const finalBits = permute([...R, ...L], IP_INV);
    const cipherHex = bitsToHex(finalBits);
    html += makeStep(23, `Apply Inverse IP (IP⁻¹): ${c(cipherHex)}`);
    stepsEl.innerHTML = html;
    resultEl.innerHTML = `
      <div class="result-box result-box-purple">
        <div class="result-label">Ciphertext (hex)</div>
        <div class="result-val result-val-purple">${cipherHex}</div>
      </div>`;
  } else {
    // Decrypt: reverse subkeys
    const revSubkeys = [...subkeys].reverse();
    let L = ipBits.slice(0, 32), R = ipBits.slice(32);
    for (let i = 0; i < 16; i++) {
      const f = desFeistel(R, revSubkeys[i]);
      const newR = xorBits(L, f);
      L = R; R = newR;
      if (i < 3 || i === 15)
        html += makeStep(7 + i, `Round ${i+1} (decrypt): L${i+1} = ${c(bitsToHex(L))}  R${i+1} = ${c(bitsToHex(R))}`);
      else if (i === 3)
        html += makeStep(10, `Rounds 4–15: (intermediate rounds omitted for brevity)`);
    }
    const finalBits = permute([...R, ...L], IP_INV);
    const plainHex = bitsToHex(finalBits);
    const plainText = bytesToStr(bitsToBytes(finalBits));
    html += makeStep(23, `Apply Inverse IP (IP⁻¹): ${c(plainHex)}`);
    stepsEl.innerHTML = html;
    resultEl.innerHTML = `
      <div class="result-box result-box-purple">
        <div class="result-row">
          <div>
            <div class="result-label">Decrypted (hex)</div>
            <div class="result-val result-val-purple">${plainHex}</div>
          </div>
          <div>
            <div class="result-label">Decrypted (text)</div>
            <div class="result-val result-val-purple">${plainText}</div>
          </div>
        </div>
      </div>`;
  }

  outEl.classList.add('show');
}

// AES IMPLEMENTATION

const SBOX = [
  0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
  0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
  0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
  0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
  0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
  0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
  0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
  0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
  0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
  0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
  0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
  0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
  0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
  0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
  0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
  0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16
];

const SBOX_INV = new Array(256);
for (let i = 0; i < 256; i++) SBOX_INV[SBOX[i]] = i;

const RCON = [0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36];

function gmul(a, b) {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    const hi = a & 0x80;
    a = (a << 1) & 0xff;
    if (hi) a ^= 0x1b;
    b >>= 1;
  }
  return p;
}

function aesSubBytes(state) {
  return state.map(r => r.map(v => SBOX[v]));
}

function aesInvSubBytes(state) {
  return state.map(r => r.map(v => SBOX_INV[v]));
}

function aesShiftRows(state) {
  return state.map((row, i) => [...row.slice(i), ...row.slice(0, i)]);
}

function aesInvShiftRows(state) {
  return state.map((row, i) => [...row.slice(4 - i), ...row.slice(0, 4 - i)]);
}

function aesMixColumns(state) {
  return state[0].map((_, c) => {
    const col = state.map(r => r[c]);
    return [
      gmul(col[0],2)^gmul(col[1],3)^col[2]^col[3],
      col[0]^gmul(col[1],2)^gmul(col[2],3)^col[3],
      col[0]^col[1]^gmul(col[2],2)^gmul(col[3],3),
      gmul(col[0],3)^col[1]^col[2]^gmul(col[3],2)
    ];
  }).reduce((acc, col, c) => { col.forEach((v, r) => acc[r][c] = v); return acc; }, [[],[],[],[]].map(() => new Array(4)));
}

function aesInvMixColumns(state) {
  return state[0].map((_, c) => {
    const col = state.map(r => r[c]);
    return [
      gmul(col[0],0x0e)^gmul(col[1],0x0b)^gmul(col[2],0x0d)^gmul(col[3],0x09),
      gmul(col[0],0x09)^gmul(col[1],0x0e)^gmul(col[2],0x0b)^gmul(col[3],0x0d),
      gmul(col[0],0x0d)^gmul(col[1],0x09)^gmul(col[2],0x0e)^gmul(col[3],0x0b),
      gmul(col[0],0x0b)^gmul(col[1],0x0d)^gmul(col[2],0x09)^gmul(col[3],0x0e)
    ];
  }).reduce((acc, col, c) => { col.forEach((v, r) => acc[r][c] = v); return acc; }, [[],[],[],[]].map(() => new Array(4)));
}

function aesAddRoundKey(state, roundKey) {
  return state.map((row, r) => row.map((v, c) => v ^ roundKey[r][c]));
}

function stateToHex(state) {
  return state.map(r => r.map(v => v.toString(16).padStart(2,'0')).join('')).join('');
}

function aesKeyExpansion(keyBytes, nk) {
  const nr = nk + 6;
  const w = [];
  for (let i = 0; i < nk; i++)
    w.push([keyBytes[4*i], keyBytes[4*i+1], keyBytes[4*i+2], keyBytes[4*i+3]]);
  for (let i = nk; i < 4 * (nr + 1); i++) {
    let temp = [...w[i-1]];
    if (i % nk === 0) {
      temp = [temp[1],temp[2],temp[3],temp[0]].map(v => SBOX[v]);
      temp[0] ^= RCON[(i/nk) - 1];
    } else if (nk > 6 && i % nk === 4) {
      temp = temp.map(v => SBOX[v]);
    }
    w.push(w[i-nk].map((v, j) => v ^ temp[j]));
  }
  const roundKeys = [];
  for (let r = 0; r <= nr; r++) {
    const rk = [[],[],[],[]];
    for (let c = 0; c < 4; c++)
      for (let row = 0; row < 4; row++)
        rk[row][c] = w[r*4+c][row];
    roundKeys.push(rk);
  }
  return roundKeys;
}

function bytesToState(bytes) {
  const s = [[],[],[],[]];
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      s[r][c] = bytes[c*4+r] || 0;
  return s;
}

function stateToBytes(state) {
  const out = new Uint8Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      out[c*4+r] = state[r][c];
  return out;
}

function pkcs7Pad(bytes, blockSize) {
  const pad = blockSize - (bytes.length % blockSize);
  const out = new Uint8Array(bytes.length + pad);
  out.set(bytes);
  out.fill(pad, bytes.length);
  return out;
}

function pkcs7Unpad(bytes) {
  const pad = bytes[bytes.length - 1];
  return bytes.slice(0, bytes.length - pad);
}

function runAES() {
  const plainVal   = document.getElementById('aes-plain').value;
  const keyVal     = document.getElementById('aes-key').value;
  const keySize    = parseInt(document.getElementById('aes-keysize').value);
  const mode       = document.getElementById('aes-mode').value;

  const stepsEl  = document.getElementById('aes-steps');
  const resultEl = document.getElementById('aes-result');
  const outEl    = document.getElementById('aes-out');

  stepsEl.innerHTML = '';
  resultEl.innerHTML = '';

  const nk = keySize / 32;
  const nr = nk + 6;
  const expectedKeyLen = keySize / 8;

  if (keyVal.length !== expectedKeyLen) {
    stepsEl.innerHTML = `<div class="error-box">Key must be exactly ${expectedKeyLen} characters for ${keySize}-bit AES.</div>`;
    outEl.classList.add('show');
    return;
  }

  const c = v => dc(v, 'aes-code');

  const keyBytes   = strToBytes(keyVal).slice(0, expectedKeyLen);
  const roundKeys  = aesKeyExpansion(keyBytes, nk);

  let html = '';
  html += makeStep(1, `Input text → bytes: ${c(toHex(strToBytes(plainVal)))}`);
  html += makeStep(2, `Key (${keySize}-bit): ${c(toHex(keyBytes))}`);
  html += makeStep(3, `Key expansion: generate ${nr + 1} round keys`);
  html += makeStep(4, `Round Key 0: ${c(stateToHex(roundKeys[0]))}`);
  html += makeStep(5, `Round Key 1: ${c(stateToHex(roundKeys[1]))}`);

  if (mode === 'encrypt') {
    const padded = pkcs7Pad(strToBytes(plainVal), 16);
    html += makeStep(6, `PKCS#7 padding → ${padded.length} bytes, ${padded.length/16} block(s)`);

    let allCipher = new Uint8Array(0);
    for (let b = 0; b < padded.length; b += 16) {
      const block = padded.slice(b, b + 16);
      let state = bytesToState(block);

      html += makeStep(7 + b/16, `Block ${b/16+1}: AddRoundKey with round key 0`);
      state = aesAddRoundKey(state, roundKeys[0]);

      for (let round = 1; round <= nr; round++) {
        state = aesSubBytes(state);
        state = aesShiftRows(state);
        if (round < nr) state = aesMixColumns(state);
        state = aesAddRoundKey(state, roundKeys[round]);
        if (round === 1 || round === nr)
          html += makeStep(8 + b/16, `Block ${b/16+1} Round ${round}: SubBytes → ShiftRows${round < nr ? ' → MixColumns' : ''} → AddRoundKey: ${c(stateToHex(state))}`);
        else if (round === 2)
          html += makeStep(9 + b/16, `Block ${b/16+1} Rounds 2–${nr-1}: (intermediate rounds)`);
      }

      const cipher = stateToBytes(state);
      const combined = new Uint8Array(allCipher.length + cipher.length);
      combined.set(allCipher); combined.set(cipher, allCipher.length);
      allCipher = combined;
    }

    const cipherHex = toHex(allCipher);
    const cipherB64 = btoa(String.fromCharCode(...allCipher));
    html += makeStep(20, `Final ciphertext: ${c(cipherHex)}`);
    stepsEl.innerHTML = html;
    resultEl.innerHTML = `
      <div class="result-box result-box-orange">
        <div class="result-row">
          <div>
            <div class="result-label">Ciphertext (hex)</div>
            <div class="result-val result-val-orange">${cipherHex}</div>
          </div>
          <div>
            <div class="result-label">Ciphertext (base64)</div>
            <div class="result-val result-val-orange">${cipherB64}</div>
          </div>
        </div>
      </div>`;
  } else {
    // Decrypt
    let inputBytes;
    try {
      // Try hex input
      if (/^[0-9a-fA-F]+$/.test(plainVal) && plainVal.length % 32 === 0) {
        inputBytes = new Uint8Array(plainVal.match(/.{2}/g).map(h => parseInt(h, 16)));
      } else {
        // Try base64
        const raw = atob(plainVal);
        inputBytes = new Uint8Array([...raw].map(c => c.charCodeAt(0)));
      }
    } catch {
      stepsEl.innerHTML = `<div class="error-box">For decryption, enter ciphertext as hex or base64 from a previous encryption.</div>`;
      outEl.classList.add('show');
      return;
    }

    html += makeStep(6, `Input: ${inputBytes.length} bytes, ${inputBytes.length/16} block(s)`);

    let allPlain = new Uint8Array(0);
    for (let b = 0; b < inputBytes.length; b += 16) {
      const block = inputBytes.slice(b, b + 16);
      let state = bytesToState(block);
      state = aesAddRoundKey(state, roundKeys[nr]);

      for (let round = nr - 1; round >= 0; round--) {
        state = aesInvShiftRows(state);
        state = aesInvSubBytes(state);
        state = aesAddRoundKey(state, roundKeys[round]);
        if (round > 0) state = aesInvMixColumns(state);
        if (round === nr-1 || round === 0)
          html += makeStep(7 + b/16, `Block ${b/16+1} Round ${nr-round}: InvShiftRows → InvSubBytes → AddRoundKey${round > 0 ? ' → InvMixColumns' : ''}: ${c(stateToHex(state))}`);
        else if (round === nr-2)
          html += makeStep(8 + b/16, `Block ${b/16+1} Rounds 2–${nr-1}: (intermediate rounds)`);
      }

      const plain = stateToBytes(state);
      const combined = new Uint8Array(allPlain.length + plain.length);
      combined.set(allPlain); combined.set(plain, allPlain.length);
      allPlain = combined;
    }

    const unpadded = pkcs7Unpad(allPlain);
    const plainText = bytesToStr(unpadded);
    html += makeStep(20, `Remove PKCS#7 padding → ${unpadded.length} bytes`);
    stepsEl.innerHTML = html;
    resultEl.innerHTML = `
      <div class="result-box result-box-orange">
        <div class="result-row">
          <div>
            <div class="result-label">Decrypted (hex)</div>
            <div class="result-val result-val-orange">${toHex(unpadded)}</div>
          </div>
          <div>
            <div class="result-label">Decrypted (text)</div>
            <div class="result-val result-val-orange">${plainText}</div>
          </div>
        </div>
      </div>`;
  }

  outEl.classList.add('show');
}