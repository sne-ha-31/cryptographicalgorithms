<html>
<head>
    <style>
        body {
            font-family: 'Segoe UI', Arial, sans-serif;
            background-color: #f0f8ff;
            padding: 20px;
        }
        h2 { text-align: center; color: #2c3e50; }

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
            color: #34495e;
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

        input[type="text"] {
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

    <h2>Exercise 2 : Playfair Cipher</h2>

    <div class="cipher-row">
        <div class="container">
            <h3>Playfair Cipher Encryption</h3>
            <div class="input-group">
                <label>Plain Text:</label>
                <input type="text" id="playfairEncText">
            </div>
            <div class="input-group">
                <label>Key:</label>
                <input type="text" id="playfairEncKey">
            </div>
            <button onclick="playfairEncrypt()">Compute</button>
            <div class="output" id="playfairEncOutput"></div>
        </div>

        <div class="container">
            <h3>Playfair Cipher Decryption</h3>
            <div class="input-group">
                <label>Cipher Text:</label>
                <input type="text" id="playfairDecText">
            </div>
            <div class="input-group">
                <label>Key:</label>
                <input type="text" id="playfairDecKey">
            </div>
            <button onclick="playfairDecrypt()">Compute</button>
            <div class="output" id="playfairDecOutput"></div>
        </div>
    </div>

<script>
// Utility Functions
function prepareText(text) {
    return text.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
}

// Generate 5x5 matrix using nested loops instead of slice
function generateMatrix(key) {
    key = prepareText(key);
    let seen = new Set();
    let flatArray = [];
    let alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ";

    // Combine key and alphabet without duplicates
    for (let ch of (key + alphabet)) {
        if (!seen.has(ch)) {
            seen.add(ch);
            flatArray.push(ch);
        }
    }

    // Build 5x5 matrix using nested loops
    let table = [];
    let k = 0;
    for (let i = 0; i < 5; i++) {
        let row = [];
        for (let j = 0; j < 5; j++) {
            row.push(flatArray[k]);
            k++;
        }
        table.push(row);
    }

    return table;
}

function findPosition(matrix, ch) {
    for (let i = 0; i < 5; i++)
        for (let j = 0; j < 5; j++)
            if (matrix[i][j] === ch) return [i,j];
    return null;
}

function playfairProcess(text, key, encrypt=true) {
    text = prepareText(text);
    let matrix = generateMatrix(key);
    let result = '';
    // Make digraphs
    let digraphs = [];
    for (let i = 0; i < text.length; i++) {
        let a = text[i];
        let b = text[i+1] || 'X';
        if (a === b) { b = 'X'; i--; }
        else i++;
        digraphs.push([a,b]);
    }

    let shift = encrypt ? 1 : 4; // Right for encrypt, left for decrypt (mod 5)

    for (let [a,b] of digraphs) {
        let [r1,c1] = findPosition(matrix,a);
        let [r2,c2] = findPosition(matrix,b);
        if (r1 === r2) { // same row
            result += matrix[r1][(c1+shift)%5] + matrix[r2][(c2+shift)%5];
        } else if (c1 === c2) { // same column
            result += matrix[(r1+shift)%5][c1] + matrix[(r2+shift)%5][c2];
        } else { // rectangle
            result += matrix[r1][c2] + matrix[r2][c1];
        }
    }

    return result;
}

function playfairEncrypt() {
    let text = document.getElementById('playfairEncText').value;
    let key = document.getElementById('playfairEncKey').value;
    let cipher = playfairProcess(text, key, true);
    document.getElementById('playfairEncOutput').innerText = cipher;
}

function playfairDecrypt() {
    let text = document.getElementById('playfairDecText').value;
    let key = document.getElementById('playfairDecKey').value;
    let plain = playfairProcess(text, key, false);
    document.getElementById('playfairDecOutput').innerText = plain;
}
</script>

</body>
</html>