import { useState, useEffect, useRef } from "react";
import Head from "next/head";

const T = {
  bg: "#0e3026",
  surface: "#FFFFFF",
  card: "#FFFFFF",
  cardSel: "#FFFFFF",
  contentBg: "#EFEFEF",
  border: "#E0E0E0",
  borderSel: "#269374",
  primary: "#269374",
  primaryDark: "#0b272b",
  primarySoft: "#E6F5EF",
  primarySofter: "#D4EDE2",
  accent: "#2EB987",
  gold: "#F5B431",
  goldHover: "#E5A420",
  t1: "#1A1A1A",
  t2: "#4A4A4A",
  t3: "#8A8A8A",
  line: "#E2E0DB",
  link: "#3B82F6",
};

const fmt = (n) => "$" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const FIN_DATA = [
  { m: 2, mF: 25, wF: 15 },
  { m: 3, mF: 30, wF: 20 },
  { m: 6, mF: 55, wF: 40 },
  { m: 9, mF: 80, wF: 65 },
  { m: 12, mF: 100, wF: 85 },
  { m: 18, mF: 145, wF: 120 },
  { m: 24, mF: 185, wF: 155 },
];

function calcFin(total, months) {
  const d = FIN_DATA.find((f) => f.m === months);
  if (!d) return null;
  const mT = total + d.mF, wT = total + d.wF, wks = months * 4;
  return {
    mo: { pmt: mT / months, n: months, fee: d.mF, total: mT },
    wk: { pmt: wT / wks, n: wks, fee: d.wF, total: wT },
  };
}

function getConfirmData(sel, ORDER) {
  if (!sel) return null;
  if (sel.type === "net") {
    return {
      headline: `1 payment of ${fmt(ORDER + sel.fee)}`,
      subtitle: `Payment due ${sel.term} days from invoice date.`,
      fee: sel.fee,
      total: ORDER + sel.fee,
    };
  }
  const c = calcFin(ORDER, sel.months);
  if (!c) return null;
  const d = sel.freq === "wk" ? c.wk : c.mo;
  return {
    headline: `${d.n} ${sel.freq === "wk" ? "weekly" : "monthly"} payments of ${fmt(d.pmt)}`,
    subtitle: sel.freq === "wk"
      ? "First payment due 7 days after your order is shipped."
      : "First payment due 30 days after your order is shipped.",
    fee: d.fee,
    total: d.total,
  };
}

function Av({ v }) {
  const [d, sD] = useState(v);
  const p = useRef(v);
  useEffect(() => {
    const a = p.current, b = v, t0 = Date.now();
    const go = () => {
      const r = Math.min((Date.now() - t0) / 200, 1);
      sD(a + (b - a) * (1 - (1 - r) ** 3));
      if (r < 1) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
    p.current = v;
  }, [v]);
  return <>${d.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</>;
}

function CheckCircle({ on }) {
  if (on) {
    return (
      <div style={{
        width: 26, height: 26, borderRadius: 13, flexShrink: 0,
        background: T.primary,
        display: "grid", placeItems: "center",
      }}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M3 7L5.5 9.5L11 4.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }
  return (
    <div style={{
      width: 26, height: 26, borderRadius: 13, flexShrink: 0,
      border: `2px solid ${T.border}`, background: T.surface,
    }} />
  );
}

function Logo() {
  return (
    <img
      src="/brand/wordmark-dark.png"
      alt="BackdPayments"
      style={{ height: 28, width: "auto", display: "block" }}
    />
  );
}

export default function App() {
  const [screen, setScreen] = useState("select");
  const [agreed, setAgreed] = useState(false);
  const [mode, setMode] = useState("net");
  const [sel, setSel] = useState({ type: "net", term: 60, fee: 0 });
  const [finMo, setFinMo] = useState(6);
  const [showMore, setShowMore] = useState(false);
  const [on, setOn] = useState(false);

  const ORDER = 1750;
  const CREDIT = 42564;
  const popular = [3, 6, 12];

  useEffect(() => { requestAnimationFrame(() => setOn(true)); }, []);

  const c = calcFin(ORDER, finMo);
  const visMo = showMore ? FIN_DATA.map((f) => f.m) : popular;
  const confirmData = getConfirmData(sel, ORDER);

  const ctaLabel = sel
    ? sel.type === "net"
      ? `Continue with Net ${sel.term}`
      : `Continue with ${finMo}mo ${sel.freq === "wk" ? "Weekly" : "Monthly"}`
    : "Select a payment option";

  return (
    <>
      <Head>
        <title>{`BackdPayments — ${screen === "confirm" ? "Complete Your Order" : "Select Terms"}`}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/png" href="/favicon.png" />
      </Head>
      <div style={{
        minHeight: "100vh",
        backgroundColor: T.bg,
        backgroundImage: "url(/brand/bg-green.png)",
        backgroundRepeat: "repeat",
        backgroundAttachment: "fixed",
        display: "flex", alignItems: "flex-start", justifyContent: "center",
        padding: "20px 14px",
        fontFamily: "'Plus Jakarta Sans', -apple-system, sans-serif",
        WebkitFontSmoothing: "antialiased",
      }}>
        <div style={{
          width: "100%", maxWidth: 480,
          opacity: on ? 1 : 0, transform: on ? "none" : "translateY(6px)",
          transition: "all 0.4s cubic-bezier(0.22,1,0.36,1)",
        }}>
          <div style={{
            background: T.surface, borderRadius: 16,
            boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
            overflow: "hidden",
          }}>
            <div style={{
              padding: "20px 22px 0", position: "relative",
              display: "flex", justifyContent: "center", alignItems: "center",
            }}>
              <Logo />
              {screen === "confirm" && (
                <div
                  onClick={() => setScreen("select")}
                  aria-label="Back to term selection"
                  role="button"
                  style={{
                    position: "absolute", top: 18, left: 18,
                    width: 32, height: 32, borderRadius: 16,
                    border: `1.5px solid ${T.border}`,
                    display: "grid", placeItems: "center",
                    cursor: "pointer", color: T.t3,
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M9 2L4 7L9 12" stroke={T.t3} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
              <div style={{
                position: "absolute", top: 18, right: 18,
                width: 32, height: 32, borderRadius: 16,
                border: `1.5px solid ${T.border}`,
                display: "grid", placeItems: "center",
                cursor: "pointer", color: T.t3,
              }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 3L11 11M11 3L3 11" stroke={T.t3} strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {screen === "select" && (
              <>
                <div style={{ textAlign: "center", padding: "16px 22px 0" }}>
                  <h1 style={{
                    fontSize: 36, fontWeight: 800, color: T.t1, margin: 0,
                    letterSpacing: "-0.03em", lineHeight: 1.05,
                  }}>
                    Select Terms
                  </h1>
                </div>

                <div style={{
                  display: "flex", justifyContent: "center", gap: 0,
                  padding: "16px 22px 22px",
                }}>
                  {[
                    { l: "Invoice", v: "#1234", c: T.link, isLink: true },
                    { l: "Order Total", v: fmt(ORDER), c: T.t1 },
                    { l: "Credit Available", v: fmt(CREDIT), c: T.primary },
                  ].map((x, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                      {i > 0 && <div style={{ width: 1, height: 38, background: T.line }} />}
                      <div style={{ flex: 1, textAlign: "center", padding: "0 8px" }}>
                        <div style={{
                          fontSize: 11, fontWeight: 600, color: T.t3,
                          textTransform: "uppercase", letterSpacing: "0.1em",
                          marginBottom: 4,
                        }}>{x.l}</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: x.c }}>
                          {x.isLink ? (
                            <span style={{
                              color: T.link, textDecoration: "underline",
                              textUnderlineOffset: 3, cursor: "pointer", fontWeight: 700,
                            }}>{x.v}</span>
                          ) : x.v}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ padding: "0 22px 18px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    {[
                      { key: "net", label: "Net Terms" },
                      { key: "fin", label: "Pay Over Time" },
                    ].map(({ key, label }) => {
                      const active = mode === key;
                      return (
                        <button key={key}
                          onClick={() => { setMode(key); setSel(null); }}
                          style={{
                            padding: "18px 0", borderRadius: 10,
                            border: active ? `2px solid ${T.primary}` : `1.5px solid ${T.border}`,
                            background: active ? T.primarySofter : T.surface,
                            color: T.t1, cursor: "pointer",
                            fontSize: 16, fontWeight: active ? 800 : 600,
                            transition: "all 0.15s ease",
                          }}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ padding: "20px 22px 24px", background: T.contentBg, minHeight: 380 }}>
                  {mode === "net" && (
                    <div style={{ animation: "bdFade .25s ease", display: "flex", flexDirection: "column", gap: 12 }}>
                      {[
                        { term: 60, fee: 0, badge: "RECOMMENDED" },
                        { term: 30, fee: 0, badge: null },
                        { term: 90, fee: 35, badge: null },
                      ].map(({ term, fee, badge }) => {
                        const active = sel?.type === "net" && sel.term === term;
                        const total = ORDER + fee;
                        return (
                          <button key={term}
                            onClick={() => setSel({ type: "net", term, fee })}
                            style={{
                              width: "100%", padding: "20px 22px", borderRadius: 12,
                              border: active ? `2px solid ${T.primary}` : `1.5px solid transparent`,
                              background: T.card,
                              cursor: "pointer", transition: "all 0.12s ease",
                              textAlign: "left",
                              boxShadow: active ? "none" : "0 1px 2px rgba(0,0,0,0.04)",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                              <CheckCircle on={active} />
                              <div style={{ flex: 1 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                  <span style={{ fontSize: 22, fontWeight: 800, color: T.t1, letterSpacing: "-0.01em" }}>
                                    Net {term}
                                  </span>
                                  {badge && (
                                    <span style={{
                                      fontSize: 10, fontWeight: 800, color: "#fff",
                                      background: T.primaryDark,
                                      padding: "5px 12px", borderRadius: 20,
                                      letterSpacing: "0.08em",
                                    }}>{badge}</span>
                                  )}
                                </div>
                                <div style={{ fontSize: 14, color: T.t3, marginTop: 4 }}>
                                  1 payment:{" "}
                                  <span style={{ color: T.primary, fontWeight: 600 }}>
                                    {fee === 0 ? "$0 fees" : `${fmt(fee)} fee`}
                                  </span>
                                </div>
                              </div>
                              <div style={{
                                fontSize: 22, fontWeight: 800, color: T.t1,
                                letterSpacing: "-0.01em", flexShrink: 0,
                              }}>{fmt(total)}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {mode === "fin" && (
                    <div style={{ animation: "bdFade .25s ease" }}>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                        {visMo.map((m) => {
                          const active = finMo === m;
                          return (
                            <button key={m} onClick={() => {
                              setFinMo(m);
                              if (sel?.type !== "fin") setSel({ type: "fin", months: m, freq: "wk" });
                              else setSel({ ...sel, months: m });
                            }} style={{
                              padding: "10px 18px", borderRadius: 9,
                              border: active ? `2px solid ${T.primary}` : `1.5px solid ${T.border}`,
                              background: active ? T.primarySofter : T.surface,
                              color: T.t1,
                              cursor: "pointer", fontSize: 15, fontWeight: 700,
                              minHeight: 44,
                            }}>
                              {m}mo
                            </button>
                          );
                        })}
                        <button onClick={() => {
                          setShowMore(!showMore);
                          if (showMore && !popular.includes(finMo)) setFinMo(6);
                        }} style={{
                          padding: "10px 14px", borderRadius: 9,
                          border: `1.5px dashed ${T.border}`, background: "transparent",
                          color: T.t3, cursor: "pointer", fontSize: 14, fontWeight: 600,
                          minHeight: 44,
                        }}>
                          {showMore ? "Less" : "More"}
                        </button>
                      </div>

                      {c && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                          {(() => {
                            const lower = c.mo.fee <= c.wk.fee ? "mo" : "wk";
                            return [
                              { key: "wk", label: "Weekly", d: c.wk, per: "per week" },
                              { key: "mo", label: "Monthly", d: c.mo, per: "per month" },
                            ].map(({ key, label, d, per }) => {
                              const active = sel?.type === "fin" && sel.freq === key;
                              const isLower = key === lower;
                              return (
                                <button key={key}
                                  onClick={() => setSel({ type: "fin", months: finMo, freq: key })}
                                  style={{
                                    width: "100%", padding: "20px 22px", borderRadius: 12,
                                    border: active ? `2px solid ${T.primary}` : `1.5px solid transparent`,
                                    background: T.card,
                                    cursor: "pointer", textAlign: "left",
                                    boxShadow: active ? "none" : "0 1px 2px rgba(0,0,0,0.04)",
                                  }}
                                >
                                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                    <CheckCircle on={active} />
                                    <div style={{ flex: 1 }}>
                                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                        <span style={{ fontSize: 20, fontWeight: 800, color: T.t1 }}>{label}</span>
                                        {isLower && (
                                          <span style={{
                                            fontSize: 10, fontWeight: 800, color: "#fff",
                                            background: T.primaryDark,
                                            padding: "5px 12px", borderRadius: 20,
                                            letterSpacing: "0.06em",
                                          }}>LOWER FEE</span>
                                        )}
                                      </div>
                                      <div style={{ fontSize: 14, color: T.t3, marginTop: 4 }}>
                                        {d.n} payments · <span style={{ color: T.primary, fontWeight: 600 }}>{fmt(d.fee)} fee</span>
                                      </div>
                                    </div>
                                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                                      <div style={{ fontSize: 22, fontWeight: 800, color: T.t1, letterSpacing: "-0.01em", lineHeight: 1 }}>
                                        <Av v={d.pmt} />
                                      </div>
                                      <div style={{ fontSize: 12, color: T.t3, marginTop: 2 }}>{per}</div>
                                    </div>
                                  </div>
                                </button>
                              );
                            });
                          })()}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div style={{ padding: "20px 22px 14px" }}>
                  <button
                    disabled={!sel}
                    onClick={() => sel && setScreen("confirm")}
                    style={{
                      width: "100%", padding: "20px", borderRadius: 12, border: "none",
                      background: sel ? T.gold : T.border,
                      color: sel ? T.t1 : T.t3,
                      fontSize: 18, fontWeight: 800,
                      cursor: sel ? "pointer" : "default",
                      transition: "all 0.2s ease", minHeight: 60,
                      letterSpacing: "-0.01em",
                    }}
                    onMouseEnter={(e) => { if (sel) e.currentTarget.style.background = T.goldHover; }}
                    onMouseLeave={(e) => { if (sel) e.currentTarget.style.background = T.gold; }}
                  >
                    {ctaLabel}
                  </button>
                </div>

                <div style={{ textAlign: "center", paddingBottom: 22 }}>
                  <span style={{
                    fontSize: 14, color: T.t1, fontWeight: 500,
                    textDecoration: "underline", textUnderlineOffset: 3,
                    cursor: "pointer",
                  }}>
                    Get Assistance
                  </span>
                </div>
              </>
            )}

            {screen === "confirm" && confirmData && (
              <div style={{ animation: "bdFade .25s ease" }}>
                <div style={{ padding: "20px 26px 14px" }}>
                  <h1 style={{
                    fontSize: 36, fontWeight: 800, color: T.t1, margin: 0,
                    letterSpacing: "-0.03em", lineHeight: 1.05,
                  }}>
                    Complete Your Order
                  </h1>
                </div>

                <div style={{ padding: "0 22px 16px" }}>
                  <div style={{
                    border: `2px solid ${T.primary}`,
                    borderRadius: 12,
                    padding: "22px 20px",
                    textAlign: "center",
                    background: T.surface,
                  }}>
                    <div style={{
                      fontSize: 20, fontWeight: 800, color: T.t1,
                      letterSpacing: "-0.01em",
                    }}>
                      {confirmData.headline}
                    </div>
                    <div style={{ fontSize: 13, color: T.t2, marginTop: 6 }}>
                      {confirmData.subtitle}
                    </div>

                    <div style={{
                      display: "flex", marginTop: 18, alignItems: "stretch",
                    }}>
                      <div style={{ flex: 1, textAlign: "center" }}>
                        <div style={{
                          fontSize: 11, fontWeight: 700, color: T.t3,
                          textTransform: "uppercase", letterSpacing: "0.1em",
                        }}>
                          Fee Cost
                        </div>
                        <div style={{
                          fontSize: 22, fontWeight: 800, color: T.primary, marginTop: 4,
                          letterSpacing: "-0.01em",
                        }}>
                          {fmt(confirmData.fee)}
                        </div>
                      </div>
                      <div style={{ width: 1, background: T.line }} />
                      <div style={{ flex: 1, textAlign: "center" }}>
                        <div style={{
                          fontSize: 11, fontWeight: 700, color: T.t3,
                          textTransform: "uppercase", letterSpacing: "0.1em",
                        }}>
                          Total Amount
                        </div>
                        <div style={{
                          fontSize: 22, fontWeight: 800, color: T.primary, marginTop: 4,
                          letterSpacing: "-0.01em",
                        }}>
                          {fmt(confirmData.total)}
                        </div>
                      </div>
                    </div>

                    <div style={{ marginTop: 18 }}>
                      <span
                        onClick={() => setScreen("select")}
                        style={{
                          fontSize: 13, color: T.t1, fontWeight: 500,
                          textDecoration: "underline", textUnderlineOffset: 3,
                          cursor: "pointer",
                        }}
                      >
                        Select different terms
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ padding: "0 22px 16px" }}>
                  <div style={{
                    background: T.contentBg, borderRadius: 10,
                    padding: "16px 18px",
                    maxHeight: 180, overflowY: "auto",
                  }}>
                    <div style={{
                      fontSize: 12, fontWeight: 800, color: T.t1,
                      textTransform: "uppercase", letterSpacing: "0.06em",
                      textAlign: "center", marginBottom: 12,
                    }}>
                      Future Receivables Sale Agreement
                    </div>
                    <div style={{ fontSize: 13, color: T.t2, lineHeight: 1.55 }}>
                      This FUTURE RECEIVABLES SALE AGREEMENT (&quot;Agreement&quot;) dated:11/12/2025 (&quot;Effective Date&quot;),
                      is made by and between Austin Business Finance, LLC, a Texas limited liability
                      company (&quot;Purchaser&quot;), GoTech Investments,
                      with a business address of: 1949 S IH-35 Frontage Rd, Ste 410, Austin,
                      Texas, 78741
                      (&quot;Merchant&quot;), and Michail Myburgh and Charl Naude (whether one or more, the
                      &quot;Guarantor&quot;).
                    </div>
                  </div>
                </div>

                <div style={{ padding: "0 22px 18px" }}>
                  <label style={{
                    display: "flex", alignItems: "center", gap: 12, cursor: "pointer",
                  }}>
                    <div style={{
                      width: 26, height: 26, borderRadius: 6,
                      background: agreed ? T.primary : T.surface,
                      border: agreed ? `2px solid ${T.primary}` : `2px solid ${T.border}`,
                      display: "grid", placeItems: "center", flexShrink: 0,
                      transition: "all 0.12s ease",
                    }}>
                      {agreed && (
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M3 7L5.5 9.5L11 4.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
                    />
                    <span style={{ fontSize: 14, color: T.t1, lineHeight: 1.4 }}>
                      I have read and agree to the{" "}
                      <span style={{
                        color: T.primary, textDecoration: "underline",
                        textUnderlineOffset: 2, cursor: "pointer",
                      }}>
                        loan terms and conditions
                      </span>
                    </span>
                  </label>
                </div>

                <div style={{ padding: "0 22px 14px" }}>
                  <button
                    disabled={!agreed}
                    style={{
                      width: "100%", padding: "20px", borderRadius: 12, border: "none",
                      background: agreed ? T.gold : T.border,
                      color: agreed ? T.t1 : T.t3,
                      fontSize: 18, fontWeight: 800,
                      cursor: agreed ? "pointer" : "default",
                      transition: "all 0.2s ease", minHeight: 60,
                      letterSpacing: "-0.01em",
                    }}
                    onMouseEnter={(e) => { if (agreed) e.currentTarget.style.background = T.goldHover; }}
                    onMouseLeave={(e) => { if (agreed) e.currentTarget.style.background = T.gold; }}
                  >
                    Confirm Terms & Complete Order
                  </button>
                </div>

                <div style={{ textAlign: "center", paddingBottom: 22 }}>
                  <span style={{
                    fontSize: 14, color: T.t1, fontWeight: 500,
                    textDecoration: "underline", textUnderlineOffset: 3,
                    cursor: "pointer",
                  }}>
                    Get Assistance
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <style>{`
          @keyframes bdFade { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }
          button:focus-visible{outline:2px solid ${T.primary};outline-offset:2px}
        `}</style>
      </div>
    </>
  );
}
