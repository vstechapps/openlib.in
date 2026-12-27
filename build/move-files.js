const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, '../src');
const docsPath = path.join(__dirname, '../docs');
const filesToCopy = ['index.html', 'CNAME'];

try {
    fs.mkdirSync(docsPath, { recursive: true });
    for (const file of filesToCopy) {
        const sourceFile = path.join(sourcePath, file);
        const destinationFile = path.join(docsPath, file);
        if (!fs.existsSync(sourceFile)) {
            throw new Error(`Required source file not found: ${sourceFile}`);
        }
        fs.copyFileSync(sourceFile, destinationFile);
        console.log(`Copied src/${file} to docs/${file}`);
    }
} catch (error) {
    console.error('Failed to copy static site files:', error);
    process.exitCode = 1;
}
