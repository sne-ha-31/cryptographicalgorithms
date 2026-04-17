MILLER RABIN
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Miller-Rabin Primality Test</title>
    <style>
        body {
            margin: 0;
            height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            background-color: #cce7ff;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        .container {
            background-color: white;
            padding: 30px;
            width: 350px;
            border-radius: 12px;
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
            text-align: center;
        }

        input {
            padding: 10px;
            width: 80%;
            margin-bottom: 15px;
            border: 1px solid #ccc;
            border-radius: 4px;
            font-size: 16px;
        }

        button {
            padding: 10px 20px;
            font-size: 16px;
            cursor: pointer;
            background-color: #007bff;
            color: white;
            border: none;
            border-radius: 4px;
            transition: background 0.3s;
        }

        button:hover {
            background-color: #0056b3;
        }

        .output {
            margin-top: 20px;
            font-size: 18px;
            font-weight: bold;
        }
    </style>
</head>

<body>

<div class="container">
    <h2>Miller–Rabin Test</h2>
    <p>Enter a number to check primality:</p>
    <input type="number" id="numInput" placeholder="Enter a number">
    <br>
    <button onclick="checkPrimality()">Check Number</button>
    <div class="output" id="result"></div>
</div>
<script>
    function power(x, y, p) {
        let res = 1;
        x = x % p;
        while (y > 0) {
            if (y & 1) res = (res * x) % p;
            y = y >> 1;
            x = (x * x) % p;
        }
        return res;
    }
    function millerTest(d, n) {
        let a = 2 + Math.floor(Math.random() * (n - 4));
        let x = power(a, d, n);
        if (x === 1 || x === n - 1) return true;
        while (d !== n - 1) {
            x = (x * x) % n;
            d *= 2;
            if (x === 1) return false;
            if (x === n - 1) return true;
        }
        return false;
    }
    function isPrime(n, k) {
        if (n <= 1 || n === 4) return false;
        if (n <= 3) return true;
        let d = n - 1;
        while (d % 2 === 0) {
            d = Math.floor(d / 2);
        }
        for (let i = 0; i < k; i++) {
            if (!millerTest(d, n)) return false;
        }
        return true;
    }
    function checkPrimality() {
        const inputVal = document.getElementById("numInput").value;
        const n = parseInt(inputVal);
        const resultDiv = document.getElementById("result");

        if (isNaN(n)) {
            resultDiv.innerHTML = "Please enter a valid number.";
            resultDiv.style.color = "red";
            return;
        }
        const k = 5;
        const result = isPrime(n, k);
        if (result) {
            resultDiv.innerHTML = n + " is PRIME";
            resultDiv.style.color = "green";
        } else {
            resultDiv.innerHTML = n + " is COMPOSITE";
            resultDiv.style.color = "red";
        }
    }
</script>
</body>
</html>

gcd using euclidean

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>GCD Calculator</title>

    <style>
        body {
            margin: 0;
            height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            background-color: #cce7ff;
            font-family: Arial, sans-serif;
        }

        .container {
            background-color: white;
            padding: 25px;
            width: 300px;
            border-radius: 8px;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
            text-align: center;
        }

        h2 {
            margin-bottom: 15px;
        }

        input {
            width: 90%;
            padding: 8px;
            margin: 8px 0;
            font-size: 14px;
        }

        button {
            padding: 8px 15px;
            margin-top: 10px;
            font-size: 14px;
            cursor: pointer;
        }

        .result {
            margin-top: 15px;
            font-weight: bold;
        }

        .error {
            color: red;
        }
    </style>
</head>

<body>

<div class="container">
    <h2>GCD Calculator</h2>

    <input type="number" id="num1" placeholder="Enter first number">
    <input type="number" id="num2" placeholder="Enter second number">

    <button onclick="calculateGCD()">Find GCD</button>

    <div class="result" id="output"></div>
</div>

<script>
    function findGCD(a, b) {
        if (a === 0) {
            return b;
        }
        return findGCD(b % a, a);
    }
    function calculateGCD() {
        const num1 = document.getElementById("num1").value;
        const num2 = document.getElementById("num2").value;
        const output = document.getElementById("output");
        output.className = "result";
        try {
            if (num1 === "" || num2 === "") {
                throw new Error("empty");
            }
            const a = parseInt(num1);
            const b = parseInt(num2);
            if (isNaN(a) || isNaN(b)) {
                throw new Error("invalid");
            }
            const result = findGCD(Math.abs(a), Math.abs(b));
            output.textContent = `The GCD of ${a} and ${b} is: ${result}`;
        } catch (e) {
            output.textContent = "Please enter valid integers only.";
            output.classList.add("error");
        }
    }
</script>

</body>
</html>

normal gcd calculator

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>GCD Calculator (Brute Force)</title>
    <style>
        body {
            margin: 0;
            height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            background-color: #cce7ff;
            font-family: Arial, sans-serif;
        }
        .container {
            background-color: white;
            padding: 25px;
            width: 300px;
            border-radius: 8px;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
            text-align: center;
        }
        h2 {
            margin-bottom: 15px;
        }
        input {
            width: 90%;
            padding: 8px;
            margin: 8px 0;
            font-size: 14px;
        }
        button {
            padding: 8px 15px;
            margin-top: 10px;
            font-size: 14px;
            cursor: pointer;
        }
        .result {
            margin-top: 15px;
            font-weight: bold;
        }
        .error {
            color: red;
        }
    </style>
</head>
<body>
<div class="container">
    <h2>GCD Calculator</h2>
    <input type="number" id="num1" placeholder="Enter first number">
    <input type="number" id="num2" placeholder="Enter second number">
    <button onclick="calculateGCD()">Find GCD</button>
    <div class="result" id="output"></div>
</div>
<script>
    function findGCD(a, b) {
        let gcd = 1;
        let limit = Math.min(a, b);
        for (let i = 1; i <= limit; i++) {
            if (a % i === 0 && b % i === 0) {
                gcd = i;
            }
        }
        return gcd;
    }
    function calculateGCD() {
        const num1 = document.getElementById("num1").value;
        const num2 = document.getElementById("num2").value;
        const output = document.getElementById("output");
        output.className = "result";
        if (num1 === "" || num2 === "") {
            output.textContent = "Please enter valid integers only.";
            output.classList.add("error");
            return;
        }
        const a = Math.abs(parseInt(num1));
        const b = Math.abs(parseInt(num2));
        if (isNaN(a) || isNaN(b)) {
            output.textContent = "Please enter valid integers only.";
            output.classList.add("error");
            return;
        }
        const result = findGCD(a, b);
        output.textContent = `The GCD of ${a} and ${b} is: ${result}`;
    }
</script>

</body>
</html>