const fs = require("fs");
const Papa = require("papaparse");
const readline = require("readline");

// =======================
// LOAD DATASET
// =======================

console.log("Training Started...\n");

const file = fs.readFileSync("spam.csv", "utf8");

const parsed = Papa.parse(file, {
    header: true,
    skipEmptyLines: true
});

const data = parsed.data;

// =======================
// TRAINING VARIABLES
// =======================

let spamWords = {};
let hamWords = {};

let spamCount = 0;
let hamCount = 0;

let totalSpamWords = 0;
let totalHamWords = 0;

// =======================
// TRAIN MODEL
// =======================

for (const row of data) {

    if (!row.label || !row.message) continue;

    const label = row.label.trim().toLowerCase();

    const message = row.message
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, " ");

    const words = message.split(/\s+/);

    if (label === "spam") {

        spamCount++;

        words.forEach(word => {

            if (word.length === 0) return;

            spamWords[word] =
                (spamWords[word] || 0) + 1;

            totalSpamWords++;

        });

    } else {

        hamCount++;

        words.forEach(word => {

            if (word.length === 0) return;

            hamWords[word] =
                (hamWords[word] || 0) + 1;

            totalHamWords++;

        });
    }
}

// =======================
// VOCABULARY
// =======================

const vocabulary = new Set([
    ...Object.keys(spamWords),
    ...Object.keys(hamWords)
]);

const vocabSize = vocabulary.size;

// =======================
// TRAINING SUMMARY
// =======================

console.log("Training Completed!");
console.log("----------------------------");
console.log("Total Records :", data.length);
console.log("Spam Messages :", spamCount);
console.log("Ham Messages  :", hamCount);
console.log("Vocabulary    :", vocabSize);
console.log("----------------------------");

// =======================
// PREDICTION FUNCTION
// =======================

function predict(message) {

    message = message
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, " ");

    const words = message.split(/\s+/);

    let spamProb = Math.log(
        spamCount / (spamCount + hamCount)
    );

    let hamProb = Math.log(
        hamCount / (spamCount + hamCount)
    );

    words.forEach(word => {

        if (word.length === 0) return;

        const spamWordCount =
            spamWords[word] || 0;

        const hamWordCount =
            hamWords[word] || 0;

        spamProb += Math.log(
            (spamWordCount + 1) /
            (totalSpamWords + vocabSize)
        );

        hamProb += Math.log(
            (hamWordCount + 1) /
            (totalHamWords + vocabSize)
        );

    });

    if (spamProb > hamProb)
        return "SPAM";

    return "NOT SPAM";
}

// =======================
// USER INPUT
// =======================

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question("\nEnter a message:\n\n> ", (input) => {

    const result = predict(input);

    console.log("\nPrediction");
    console.log("----------------------------");
    console.log(result);

    rl.close();

});