// Test detection patterns directly
const testData = "My SSN is 123-45-6789 Call me at +1-555-867-5309 Email: john.doe@company.com DOB: 03/15/1990 Driver's License: D1234567";
console.log("Test input:", testData);
console.log("");

// Test individual patterns
const patterns = [
  { name: "SSN Natural", pattern: /(?:my\s+)?(?:ssn|social\s+security\s+(?:number|nr)|sosialversicherungsnummer|steuer-?id|tax\s+id)\s+(?:is|:)?\s*\d{3}[-\s/]?\d{2}[-\s/]?\d{4}/gi },
  { name: "SSN Bare", pattern: /\b\d{3}[-\s/]?\d{2}[-\s/]?\d{4}\b/g },
  { name: "Phone", pattern: /(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g },
  { name: "Email", pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
  { name: "DOB", pattern: /(?:dob|date\s+of\s+birth|geburtsdatum|born|geb\.?)\s*[:=]?\s*\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\b(?:0?[1-9]|[12]\d|3[01])[/-](?:0?[1-9]|1[0-2])[/-](?:19\d{2}|20\d{2})\b/gi },
  { name: "Driver License", pattern: /(?:driver[\'s]*\s+lic(?:ense|\.)?|dl\s*#?|driver\s*id|fahrererlaubnis|führerschein)\s*[:=]?\s*[A-Z]\d{6,8}|\b[A-Z]{1,2}\d{5,8}\b/gi }
];

patterns.forEach(({ name, pattern }) => {
  const matches = [];
  let match;
  const testPattern = new RegExp(pattern.source, pattern.flags);
  while ((match = testPattern.exec(testData)) !== null) {
    matches.push(match[0]);
  }
  console.log(`${name}: ${matches.length > 0 ? '✓ ' + matches.join(', ') : '✗ No matches'}`);
});
