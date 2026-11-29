const fs = require("fs");
let p = "C:/film/src/scenes60.tsx";
let s = fs.readFileSync(p, "utf8");
s = s.replace('top: cfg.end ? 300 : 740', 'top: cfg.end ? 300 : 230');
s = s.replace('style={{ width: 520, filter: "brightness(0) invert(1)" }}', 'style={{ width: 460, filter: "brightness(0) invert(1)" }}');
fs.writeFileSync(p, s);
console.log("ok");
