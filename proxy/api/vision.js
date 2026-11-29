module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST only" });
    return;
  }
  try {
    const body = req.body || {};
    const upstream = req.headers["x-upstream"] || process.env.UPSTREAM_URL || "https://opencode.ai/zen/v1/chat/completions";
    const key = req.headers["x-key"] || process.env.UPSTREAM_KEY || "";
    const model = body.model || "muse-spark-1.3";

    const payload = {
      model,
      messages: body.messages,
      max_tokens: body.max_tokens || 900,
    };

    const r = await fetch(upstream, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${key}`,
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36",
      },
      body: JSON.stringify(payload),
    });

    const text = await r.text();
    res.status(r.status);
    res.setHeader("Content-Type", "application/json");
    res.send(text);
  } catch (e) {
    res.status(500).json({ error: String(e && e.message ? e.message : e) });
  }
};
