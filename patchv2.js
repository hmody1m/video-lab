const fs = require("fs");
let p = "C:/film/src/Film60v2.tsx";
let s = fs.readFileSync(p, "utf8");
s = s.replace('      <Label text="NVIDIA · 1993" />\n', "");
fs.writeFileSync(p, s);
console.log("ok");
