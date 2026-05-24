const { detect } = require('./packages/detection-engine/dist/detector.js');

const testData = "My SSN is 123-45-6789 Call me at +1-555-867-5309 Email: john.doe@company.com DOB: 03/15/1990 Driver's License: D1234567";

console.log("Testing detection with:", testData);
console.log("");

try {
  const result = detect(testData, [], []);
  console.log("Matches found:", result.matches.length);
  console.log("Categories:", result.categories);
  console.log("Severity Score:", result.severityScore);
  console.log("Recommendation:", result.recommendation);
  console.log("Reasons:", result.reasons);
  console.log("");
  console.log("Detailed matches:");
  result.matches.forEach((m, i) => {
    console.log(`${i+1}. [${m.category}] "${m.matchedText}" (rule: ${m.ruleId}, confidence: ${m.confidence})`);
  });
} catch (err) {
  console.error("Error:", err.message);
}
