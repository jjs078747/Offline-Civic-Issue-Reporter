const fs = require("fs");
const path = require("path");

const file = path.join(
  __dirname,
  "..",
  "node_modules",
  "onnxruntime-react-native",
  "android",
  "build.gradle",
);
if (!fs.existsSync(file)) process.exit(0);

let text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");

text = text
  .replace(/buildscript \{[\s\S]*?\n\}\n/, "")
  .replace(
    /\n  if \(VersionNumber\.parse\(REACT_NATIVE_VERSION\)[\s\S]*?\n  \}\n/,
    "\n",
  )
  .replace(/\n  lintOptions \{[\s\S]*?\n  \}\n/, "\n");

fs.writeFileSync(file, text);
console.log("onnxruntime-react-native: Android build file fixed");
