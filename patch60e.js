const fs = require("fs");
let p = "C:/film/src/scenes60.tsx";
let s = fs.readFileSync(p, "utf8");
const old = `      {cfg.logo ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: cfg.end ? 300 : 230, display: "flex", justifyContent: "center" }}>
          <Img src={staticFile("nv/logo.svg")} style={{ width: 460, filter: "brightness(0) invert(1)" }} />
        </div>
      ) : null}`;
const neu = `      {cfg.logo ? (
        cfg.end ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}>
            <Img src={staticFile("nv/logo.svg")} style={{ width: 460, filter: "brightness(0) invert(1)" }} />
          </div>
        ) : (
          <div style={{ position: "absolute", right: 80, bottom: 70 }}>
            <Img src={staticFile("nv/logo.svg")} style={{ width: 300, filter: "brightness(0) invert(1)" }} />
          </div>
        )
      ) : null}`;
s = s.replace(old, neu);
fs.writeFileSync(p, s);
console.log(s.includes("right: 80, bottom: 70") ? "patched" : "NOT FOUND");
