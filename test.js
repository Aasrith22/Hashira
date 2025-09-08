const fs = require('fs');

function convertToDecimal(base, value) {
    return BigInt(parseInt(value, base));
}

function lagrangeInterpolation(points) {
    let result = 0n;
    for (let i = 0; i < points.length; i++) {
        let xi = BigInt(points[i][0]);
        let yi = points[i][1];

        let numerator = yi;
        let denominator = 1n;

        for (let j = 0; j < points.length; j++) {
            if (i !== j) {
                let xj = BigInt(points[j][0]);
                numerator = numerator * (-xj);
                denominator = denominator * (xi - xj);
            }
        }

        result += numerator / denominator;
    }
    return result;
}

function solveTestCase(fileName) {
    fs.readFile(fileName, 'utf8', (err, data) => {
        if (err) {
            console.error(`Error reading file ${fileName}: ${err}`);
            return;
        }

        try {
            const jsonData = JSON.parse(data);
            let points = [];

            for (let key in jsonData) {
                if (key !== "keys") {
                    let base = parseInt(jsonData[key].base);
                    let value = jsonData[key].value;
                    let numericValue = convertToDecimal(base, value);
                    points.push([parseInt(key), numericValue]);
                }
            }

            points.sort((a, b) => a[0] - b[0]);
            const k = jsonData.keys.k;
            points = points.slice(0, k);

            if (points.length < k) {
                console.error(`At least ${k} points are required for Lagrange interpolation.`);
            } else {
                let secret = lagrangeInterpolation(points);
                console.log(`Recovered secret (c): ${secret.toString()}`);
            }
        } catch (error) {
            console.error(`Error parsing JSON from ${fileName}: ${error}`);
        }
    });
}

// Get command line argument for the JSON file
const args = process.argv.slice(2);
if (args.length > 0) {
    solveTestCase(args[0]);
} else {
    console.error("Please provide a JSON file as argument");
}
