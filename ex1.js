<html>
<head>
    <style>
        body {
            font-family: 'Segoe UI', Arial, sans-serif;
            background-color: #f0f8ff;
            padding: 20px;
        }
        h2 { text-align: center; color: red; }

        .cipher-row {
            display: flex;
            gap: 20px;
            justify-content: center;
            margin-bottom: 40px;
            flex-wrap: wrap;
        }

        .container {
            padding: 20px;
            border-radius: 8px;
            flex: 1;
            max-width: 450px;
        }

        h3 {
            margin-top: 0;
            color: blue;
            border-bottom: 1px solid #eee;
            padding-bottom: 10px;
        }

        .input-group {
            display: flex;
            flex-direction: column;
            margin-bottom: 15px;
        }

        label {
            margin-bottom: 5px;
            font-weight: bold;
            font-size: 0.9em;
        }

        input[type="text"], input[type="number"] {
            padding: 8px;
            border: 1px solid #ccc;
            border-radius: 4px;
        }

        button {
            width: 100%;
            padding: 10px;
            background-color: transparent;
            color: #2c3e50;
            border: 1px solid #ccc;
            border-radius: 5px;
            cursor: pointer;
            font-weight: bold;
        }

        button:hover {
            background-color: transparent;
        }

        .output {
            margin-top: 15px;
            padding: 10px;
            background-color: #f9f9f9;
            border-radius: 4px;
            min-height: 1.2em;
            font-weight: bold;
            color: #2c3e50;
            word-break: break-all;
        }
    </style>
</head>
<body>

    <h2>Exercise 1 : Substitution Algorithm</h2>

    <div class="cipher-row">
        <div class="container">
            <h3>Shift Cipher Encryption</h3>
            <div class="input-group">
                <label>Plain Text:</label>
                <input type="text" id="shiftEncText">
            </div>
            <div class="input-group">
                <label>Key:</label>
                <input type="number" id="shiftEncKey">
            </div>
            <button onclick="shiftEncrypt()">Compute</button>
            <div class="output" id="shiftEncOutput"></div>
        </div>

        <div class="container">
            <h3>Shift Cipher Decryption</h3>
            <div class="input-group">
                <label>Cipher Text:</label>
                <input type="text" id="shiftDecText">
            </div>
            <div class="input-group">
                <label>Key:</label>
                <input type="number" id="shiftDecKey">
            </div>
            <button onclick="shiftDecrypt()">Compute</button>
            <div class="output" id="shiftDecOutput"></div>
        </div>
    </div>

    <div class="cipher-row">
        <div class="container">
            <h3>Hill Cipher Encryption</h3>
            <div class="input-group">
                <label>Plain Text:</label>
                <input type="text" id="hillEncText">
            </div>
            <div class="input-group">
                <label>Key:</label>
                <input type="text" id="hillEncKey">
            </div>
            <button onclick="hillEncrypt()">Compute</button>
            <div class="output" id="hillEncOutput"></div>
        </div>

        <div class="container">
            <h3>Hill Cipher Decryption</h3>
            <div class="input-group">
                <label>Cipher Text:</label>
                <input type="text" id="hillDecText">
            </div>
            <div class="input-group">
                <label>Key:</label>
                <input type="text" id="hillDecKey">
            </div>
            <button onclick="hillDecrypt()">Compute</button>
            <div class="output" id="hillDecOutput"></div>
        </div>
    </div>

<script>

//Shift Cipher Functions
function shiftEncrypt() {
    let text = document.getElementById('shiftEncText').value.toLowerCase();
    let key = parseInt(document.getElementById('shiftEncKey').value);
    let result = '';
    for (let i = 0; i < text.length; i++) {
        let ch = text.charCodeAt(i);
        if (ch >= 97 && ch <= 122) { // 'a' to 'z'
            let encryptedChar = ((ch - 97 + key) % 26) + 65;
            result += String.fromCharCode(encryptedChar);
        } else {
            result += text[i];
        }
    }
    document.getElementById('shiftEncOutput').innerText = result;
}

function shiftDecrypt() {
    let text = document.getElementById('shiftDecText').value.toUpperCase();
    let key = parseInt(document.getElementById('shiftDecKey').value) || 0;
    let result = '';
    for (let i = 0; i < text.length; i++) {
        let ch = text.charCodeAt(i);
        if (ch >= 65 && ch <= 90) {
            let decryptedChar = ((ch - 65 - key + 26) % 26) + 97;
            result += String.fromCharCode(decryptedChar);
        } else {
            result += text[i];
        }
    }
    document.getElementById('shiftDecOutput').innerText = result;
}

//Hill Cipher Functions
function textToVector(text) {
    let vector = [];
    for (let i = 0; i < text.length; i++) {
        vector.push(text.charCodeAt(i) - 65);
    }
    return vector;
}

function vectorToText(vector) {
    let result = '';
    for (let i = 0; i < vector.length; i++) {
        result += String.fromCharCode(vector[i] + 65);
    }
    return result;
}

function multiplyMatrixVector(matrix, vector) {
    let n = vector.length;
    let result = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            result[i] += matrix[i][j] * vector[j];
        }
        result[i] = ((result[i] % 26) + 26) % 26;
    }
    return result;
}

function keyTextToMatrix(keyText) {
    let key = keyText.toUpperCase();
    let n = Math.sqrt(key.length);
    if (!Number.isInteger(n)) { alert("Key text length must be a perfect square (e.g., 4,9,16)"); return null; }
    let keyMatrix = [];
    for (let i = 0; i < n; i++) {
        let row = [];
        for (let j = 0; j < n; j++) {
            row.push(key.charCodeAt(i*n + j) - 65);
        }
        keyMatrix.push(row);
    }
    return keyMatrix;
}

function modInverse(a, m) {
    a = ((a % m) + m) % m;
    for (let x = 1; x < m; x++) if ((a*x) % m === 1) return x;
    return 0;
}

function determinant(matrix, mod) {
    let n = matrix.length;
    if (n === 1) return matrix[0][0] % mod;
    let det = 0;
    for (let c = 0; c < n; c++) {
        let subMatrix = [];
        for (let i = 1; i < n; i++) {
            let row = [];
            for (let j = 0; j < n; j++) if (j !== c) row.push(matrix[i][j]);
            subMatrix.push(row);
        }
        let sign = (c % 2 === 0 ? 1 : -1);
        det += ((sign * matrix[0][c] * determinant(subMatrix, mod)) % mod);
        det = ((det % mod) + mod) % mod;
    }
    return det;
}

function matrixCofactor(matrix, mod) {
    let n = matrix.length;
    let cofactor = [];
    for (let i = 0; i < n; i++) {
        let row = [];
        for (let j = 0; j < n; j++) {
            let subMatrix = [];
            for (let r = 0; r < n; r++) {
                if (r !== i) {
                    let subRow = [];
                    for (let c = 0; c < n; c++) if (c !== j) subRow.push(matrix[r][c]);
                    subMatrix.push(subRow);
                }
            }
            let sign = ((i + j) % 2 === 0 ? 1 : -1);
            row.push((sign * determinant(subMatrix, mod) + mod) % mod);
        }
        cofactor.push(row);
    }
    return cofactor;
}

function transpose(matrix) {
    let n = matrix.length;
    let t = [];
    for (let i = 0; i < n; i++) {
        let row = [];
        for (let j = 0; j < n; j++) row.push(matrix[j][i]);
        t.push(row);
    }
    return t;
}

function inverseMatrix(matrix, mod) {
    let det = determinant(matrix, mod);
    let detInv = modInverse(det, mod);
    if (detInv === 0) return null;
    let cofactor = matrixCofactor(matrix, mod);
    let adjugate = transpose(cofactor);
    let n = matrix.length;
    let inv = [];
    for (let i = 0; i < n; i++) {
        let row = [];
        for (let j = 0; j < n; j++) {
            row.push((adjugate[i][j] * detInv % mod + mod) % mod);
        }
        inv.push(row);
    }
    return inv;
}

function hillEncrypt() {
    let text = document.getElementById('hillEncText').value.toUpperCase();
    let keyText = document.getElementById('hillEncKey').value;
    let keyMatrix = keyTextToMatrix(keyText);
    if (!keyMatrix) { alert("Invalid key!"); return; }
    let n = keyMatrix.length;
    if (text.length % n !== 0) { alert("Plain text length is not divisible by key size (" + n + ")."); return; }
    let result = '';
    for (let i = 0; i < text.length; i += n) {
        let block = textToVector(text.substr(i, n));
        let encBlock = multiplyMatrixVector(keyMatrix, block);
        result += vectorToText(encBlock);
    }
    document.getElementById('hillEncOutput').innerText = result.toUpperCase();
}
function hillDecrypt() {
    let text = document.getElementById('hillDecText').value.toUpperCase().replace(/[^A-Z]/g,'');
    let keyText = document.getElementById('hillDecKey').value;
    let keyMatrix = keyTextToMatrix(keyText);
    if (!keyMatrix) { alert("Invalid key"); return; }
    let n = keyMatrix.length;
    if (text.length % n !== 0) { alert("Cipher text length not divisible by key size"); return; }
    let invKey = inverseMatrix(keyMatrix, 26);
    if (!invKey) { alert("Key matrix not invertible modulo 26"); return; }
    let result = '';
    for (let i = 0; i < text.length; i += n) {
        let block = textToVector(text.substr(i, n));
        let decBlock = multiplyMatrixVector(invKey, block);
        result += vectorToText(decBlock);
    }
    document.getElementById('hillDecOutput').innerText = result;
}

</script>

</body>
</html>