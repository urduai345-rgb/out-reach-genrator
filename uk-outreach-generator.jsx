import { useState } from "react";

const SERVICES = [
  { id: "web", label: "Web Development", icon: "🌐", emoji: "💻" },
  { id: "shopify", label: "Shopify Store", icon: "🛍️", emoji: "🛒" },
  { id: "marketing", label: "Digital Marketing", icon: "📈", emoji: "🎯" },
];

const INDUSTRIES = [
  "Restaurant / Cafe", "Fashion / Clothing", "Beauty / Salon",
  "Real Estate", "Law Firm", "Dental / Medical", "Gym / Fitness",
  "Retail Shop", "Accounting / Finance", "Construction",
];

const PLATFORMS = [
  { id: "linkedin", label: "LinkedIn", icon: "💼", color: "#0077b5" },
  { id: "email", label: "Cold Email", icon: "📧", color: "#ea4335" },
  { id: "instagram", label: "Instagram DM", icon: "📱", color: "#e1306c" },
];

const SYSTEM_PROMPT = `You are an expert cold outreach copywriter specializing in UK B2B clients. 
Generate professional outreach messages for a Pakistani digital agency targeting UK small businesses.

Rules:
- Sound like a NATIVE English speaker, professional UK tone
- NEVER mention you're from Pakistan unless asked
- Keep LinkedIn messages under 150 words
- Cold emails: subject line + 120-150 word body
- Instagram DMs: casual, under 80 words
- Focus on THEIR problem, not your skills
- One specific compliment about their business
- One clear pain point
- One soft CTA — never pushy
- No generic phrases like "I hope this finds you well"
- Sound human, not AI-generated

Return JSON only:
{
  "subject": "email subject (for email only, else null)",
  "message": "the outreach message",
  "followup": "a 1-sentence follow-up to send 3 days later",
  "tip": "one tactical tip for sending this message"
}`;

export default function UKOutreachGenerator() {
  const [service, setService] = useState(null);
  const [platform, setPlatform] = useState(null);
  const [industry, setIndustry] = useState("");
  const [customIndustry, setCustomIndustry] = useState("");
  const [bizName, setBizName] = useState("");
  const [painPoint, setPainPoint] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedFollowup, setCopiedFollowup] = useState(false);
  const [count, setCount] = useState(0);

  const finalIndustry = industry === "Other" ? customIndustry : industry;

  const generate = async () => {
    if (!service || !platform || !finalIndustry) return;
    setLoading(true);
    setResult(null);

    const userPrompt = `Generate a ${platform.label} outreach message for:
- Business type: ${finalIndustry} in the UK
- Business name: ${bizName || "a UK " + finalIndustry}
- Service offering: ${service.label}
- Known pain point: ${painPoint || "they likely have an outdated or no online presence"}
- Platform: ${platform.label}`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
      setCount((p) => p + 1);
    } catch {
      setResult({ message: "Error generating. Please try again.", subject: null, followup: "", tip: "" });
    }
    setLoading(false);
  };

  const copy = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === "main") { setCopied(true); setTimeout(() => setCopied(false), 2000); }
    else { setCopiedFollowup(true); setTimeout(() => setCopiedFollowup(false), 2000); }
  };

  const fullMessage = result
    ? (result.subject ? `Subject: ${result.subject}\n\n${result.message}` : result.message)
    : "";

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f8f5f0",
      fontFamily: "'Instrument Sans', sans-serif",
      padding: "24px 16px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        .card { animation: fadeIn .4s ease forwards; }
        .chip:hover { background: #1a1a2e !important; color: #fff !important; }
        .chip.sel { background: #1a1a2e !important; color: #fff !important; }
        .plat:hover { border-color: #1a1a2e !important; }
        .plat.sel { border-color: #1a1a2e !important; background: #1a1a2e !important; color: #fff !important; }
        .gen-btn:hover:not(:disabled) { background: #2d2d4e !important; transform: translateY(-1px); }
        .gen-btn:disabled { opacity: .5; cursor: not-allowed; }
        textarea:focus, input:focus, select:focus { outline: 2px solid #1a1a2e; outline-offset: 1px; }
        .copy-btn:hover { background: #1a1a2e !important; color: #fff !important; }
      `}</style>

      <div style={{ maxWidth: 520, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 28, textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#1a1a2e", color: "#f8f5f0", padding: "5px 14px", borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: 1, marginBottom: 14, textTransform: "uppercase" }}>
            🇬🇧 UK Client Outreach Generator
          </div>
          <h1 style={{ fontFamily: "Playfair Display", fontSize: 32, fontWeight: 900, color: "#1a1a2e", margin: 0, lineHeight: 1.15 }}>
            Land UK Clients<br />
            <span style={{ color: "#c4a882" }}>on Autopilot</span>
          </h1>
          <p style={{ color: "#6b6b6b", fontSize: 13, marginTop: 10 }}>
            Fill in the details → get a personalized message ready to send
          </p>
          {count > 0 && <div style={{ fontSize: 12, color: "#c4a882", fontWeight: 600, marginTop: 4 }}>✦ {count} messages generated this session</div>}
        </div>

        {/* Step 1: Service */}
        <div className="card" style={{ background: "#fff", borderRadius: 16, padding: "20px", marginBottom: 14, border: "1.5px solid #e8e2d9" }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#c4a882", letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>Step 1 — Your Service</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {SERVICES.map((s) => (
              <button key={s.id} className={`chip${service?.id === s.id ? " sel" : ""}`}
                onClick={() => setService(s)}
                style={{ padding: "8px 16px", borderRadius: 10, border: "1.5px solid #e8e2d9", background: "#f8f5f0", color: "#1a1a2e", fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "all .2s" }}>
                {s.icon} {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Platform */}
        <div className="card" style={{ background: "#fff", borderRadius: 16, padding: "20px", marginBottom: 14, border: "1.5px solid #e8e2d9" }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#c4a882", letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>Step 2 — Platform</div>
          <div style={{ display: "flex", gap: 8 }}>
            {PLATFORMS.map((p) => (
              <button key={p.id} className={`plat${platform?.id === p.id ? " sel" : ""}`}
                onClick={() => setPlatform(p)}
                style={{ flex: 1, padding: "10px 8px", borderRadius: 10, border: "1.5px solid #e8e2d9", background: "#f8f5f0", color: "#1a1a2e", fontSize: 12, fontWeight: 500, cursor: "pointer", transition: "all .2s" }}>
                <div style={{ fontSize: 18 }}>{p.icon}</div>
                <div style={{ marginTop: 4 }}>{p.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Business Details */}
        <div className="card" style={{ background: "#fff", borderRadius: 16, padding: "20px", marginBottom: 14, border: "1.5px solid #e8e2d9" }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#c4a882", letterSpacing: 1, textTransform: "uppercase", marginBottom: 14 }}>Step 3 — Target Business</div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#1a1a2e", display: "block", marginBottom: 6 }}>Industry *</label>
            <select value={industry} onChange={(e) => setIndustry(e.target.value)}
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1.5px solid #e8e2d9", background: "#f8f5f0", color: "#1a1a2e", fontSize: 13, cursor: "pointer" }}>
              <option value="">Select industry...</option>
              {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
              <option value="Other">Other (type below)</option>
            </select>
            {industry === "Other" && (
              <input placeholder="e.g. Pet Shop, Photography Studio..."
                value={customIndustry} onChange={(e) => setCustomIndustry(e.target.value)}
                style={{ width: "100%", marginTop: 8, padding: "9px 12px", borderRadius: 8, border: "1.5px solid #e8e2d9", background: "#f8f5f0", fontSize: 13, boxSizing: "border-box" }} />
            )}
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#1a1a2e", display: "block", marginBottom: 6 }}>Business Name <span style={{ color: "#aaa", fontWeight: 400 }}>(optional)</span></label>
            <input placeholder="e.g. The London Bistro"
              value={bizName} onChange={(e) => setBizName(e.target.value)}
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1.5px solid #e8e2d9", background: "#f8f5f0", fontSize: 13, boxSizing: "border-box" }} />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#1a1a2e", display: "block", marginBottom: 6 }}>Their Pain Point <span style={{ color: "#aaa", fontWeight: 400 }}>(optional)</span></label>
            <input placeholder="e.g. no website, slow site, not on Google..."
              value={painPoint} onChange={(e) => setPainPoint(e.target.value)}
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1.5px solid #e8e2d9", fontSize: 13, boxSizing: "border-box" }} />
          </div>
        </div>

        {/* Generate Button */}
        <button className="gen-btn" onClick={generate}
          disabled={!service || !platform || !finalIndustry || loading}
          style={{ width: "100%", padding: "15px", borderRadius: 12, border: "none", background: "#1a1a2e", color: "#f8f5f0", fontSize: 15, fontWeight: 600, cursor: "pointer", transition: "all .2s", marginBottom: 16, letterSpacing: 0.3 }}>
          {loading ? "✦ Generating your message..." : "✦ Generate Outreach Message"}
        </button>

        {/* Result */}
        {result && (
          <div className="card" style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #1a1a2e", overflow: "hidden", marginBottom: 14 }}>
            <div style={{ background: "#1a1a2e", padding: "12px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "#c4a882", fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" }}>
                {platform?.icon} {platform?.label} Message Ready
              </span>
              <button className="copy-btn" onClick={() => copy(fullMessage, "main")}
                style={{ padding: "5px 14px", borderRadius: 8, border: "1px solid #c4a882", background: "transparent", color: "#c4a882", fontSize: 11, fontWeight: 600, cursor: "pointer", transition: "all .2s" }}>
                {copied ? "✓ Copied!" : "Copy"}
              </button>
            </div>

            <div style={{ padding: "18px" }}>
              {result.subject && (
                <div style={{ marginBottom: 12, padding: "8px 12px", background: "#f8f5f0", borderRadius: 8, fontSize: 12 }}>
                  <span style={{ fontWeight: 700, color: "#1a1a2e" }}>Subject: </span>
                  <span style={{ color: "#333" }}>{result.subject}</span>
                </div>
              )}
              <div style={{ fontSize: 13, color: "#2d2d2d", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{result.message}</div>
            </div>

            {result.followup && (
              <div style={{ borderTop: "1px solid #f0ebe3", padding: "14px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: "#c4a882", textTransform: "uppercase", letterSpacing: 0.8 }}>📅 Follow-up (Day 3)</span>
                  <button className="copy-btn" onClick={() => copy(result.followup, "followup")}
                    style={{ padding: "3px 10px", borderRadius: 6, border: "1px solid #e8e2d9", background: "#f8f5f0", color: "#666", fontSize: 11, cursor: "pointer", transition: "all .2s" }}>
                    {copiedFollowup ? "✓" : "Copy"}
                  </button>
                </div>
                <div style={{ fontSize: 12, color: "#555", fontStyle: "italic" }}>{result.followup}</div>
              </div>
            )}

            {result.tip && (
              <div style={{ borderTop: "1px solid #f0ebe3", padding: "12px 18px", background: "#fffdf9" }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#1a1a2e" }}>💡 Pro Tip: </span>
                <span style={{ fontSize: 11, color: "#555" }}>{result.tip}</span>
              </div>
            )}
          </div>
        )}

        {/* Quick Tips */}
        <div style={{ background: "#1a1a2e", borderRadius: 16, padding: "18px", color: "#f8f5f0" }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#c4a882", letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>🇬🇧 UK Outreach Playbook</div>
          {[
            ["LinkedIn", "Send 15-20 connection requests/day to UK small biz owners. Message after they accept."],
            ["Cold Email", "Find emails via Hunter.io or Apollo.io. Best time: Tue-Thu, 8-10am UK time."],
            ["Instagram", "Look for UK businesses with 500-5k followers — they need help the most."],
            ["Follow-up", "Always follow up once after 3 days. 40% of replies come from follow-ups."],
          ].map(([title, tip]) => (
            <div key={title} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#c4a882", minWidth: 70, marginTop: 1 }}>{title}</span>
              <span style={{ fontSize: 12, color: "#b0b0c0", lineHeight: 1.5 }}>{tip}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
