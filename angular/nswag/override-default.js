const fs = require('fs'); // Import the File System module
const path = require('path'); // Import the Path module

// Path to the generated file
const filePath = path.join(__dirname, '../src/shared/service-proxies/service-proxies.ts'); // Update the path as needed

// Read the file content
let content = fs.readFileSync(filePath, 'utf8');

// Replace the import statement for moment.js
if (content.includes("_1 = -1,")) {
  content = content.replace(
    "_1 = -1,",
    "__1 = -1,"
  );

  // Write the updated content back to the file
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully updated!');
} else {
  console.log('No matching _1 = -1,');
}
