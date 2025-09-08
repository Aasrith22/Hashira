const fs = require('fs');

function convertToDecimal(base, value) {
    return parseInt(value, base);
}

function lagrangeInterpolation(points) {
    let result = 0;
    for (let i = 0; i < points.length; i++) {
        let xi = points[i][0];
        let yi = points[i][1];

        let numerator = yi;
        let denominator = 1;

        for (let j = 0; j < points.length; j++) {
            if (i !== j) {
                let xj = points[j][0];
                numerator = numerator * (-xj);
                denominator = denominator * (xi - xj);
            }
        }

        result += numerator / denominator;
    }
    return result;
}

function solveTestCase(fileName) {
    return new Promise((resolve, reject) => {
        fs.readFile(fileName, 'utf8', (err, data) => {
            if (err) {
                reject(`Error reading file ${fileName}: ${err}`);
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
                    reject(`At least ${k} points are required for Lagrange interpolation.`);
                } else {
                    let secret = lagrangeInterpolation(points);
                    resolve(`Recovered secret (c): ${secret}`);
                }
            } catch (error) {
                reject(`Error parsing JSON from ${fileName}: ${error}`);
            }
        });
    });
}

async function processAllTestCases() {
    try {
        const files = fs.readdirSync('.');
        const testFiles = files.filter(file => file.startsWith('test') && file.endsWith('.json')).sort();
        
        for (let i = 0; i < testFiles.length; i++) {
            const testFile = testFiles[i];
            console.log(`Test case ${i + 1}`);
            try {
                const result = await solveTestCase(testFile);
                console.log(result);
            } catch (error) {
                console.error(error);
            }
        }
    } catch (error) {
        console.error('Error reading directory:', error);
    }
}

processAllTestCases();
