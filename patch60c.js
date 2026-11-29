const fs = require("fs");
let p = "C:/film/src/scenes60.tsx";
let s = fs.readFileSync(p, "utf8");
s = s.replace('{ bg: "dark", chart: 0.12, narY: 900 }', '{ bg: "h100", blur: true, chart: 0.12, narY: 900 }');
s = s.replace('{ bg: "dark", chart: 0.45, stat: "$1T", year: "2023", narY: 900 }', '{ bg: "h100", blur: true, chart: 0.45, stat: "$1T", year: "2023", narY: 900 }');
s = s.replace('{ bg: "dark", chart: 0.72, stat: "$3T", year: "2024", narY: 900 }', '{ bg: "h100", blur: true, chart: 0.72, stat: "$3T", year: "2024", narY: 900 }');
s = s.replace('{ bg: "dark", chart: 1, stat: "$5T", year: "2025", green: true, narY: 900 }', '{ bg: "h100", blur: true, chart: 1, stat: "$5T", year: "2025", green: true, narY: 900 }');
fs.writeFileSync(p, s);
console.log("ok");
