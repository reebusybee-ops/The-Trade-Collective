import { useEffect, useState } from "react";
import { Pause, Play, Square } from "lucide-react";

export type LessonVisualType = "candles" | "patterns" | "structure" | "indicators" | "elliott" | "order-block" | "liquidity" | "smc";

export function LessonIllustration({ type, caption }: { type?: string; caption?: string | null }) {
  const visual = (type ?? "candles") as LessonVisualType;
  return <div className="lesson-visual">
    <div className="lesson-visual-label"><span className="eyebrow">ILLUSTRATIVE CHART STUDY</span><span className="visual-live-dot">TEACHING DIAGRAM</span></div>
    <svg viewBox="0 0 760 300" role="img" aria-label={caption || "Illustrative trading chart diagram"} className="lesson-chart-svg">
      <defs>
        <pattern id="tc-grid" width="38" height="30" patternUnits="userSpaceOnUse"><path d="M 38 0 L 0 0 0 30" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="1"/></pattern>
      </defs>
      <rect x="0" y="0" width="760" height="300" rx="14" fill="url(#tc-grid)"/>
      {visual === "candles" && <g strokeWidth="3" strokeLinecap="round">
        {[[90,144,80,190,112],[170,160,122,206,145],[250,120,84,160,100],[330,112,70,150,91],[410,90,60,130,76],[490,108,73,148,90],[570,83,52,116,65],[650,76,42,114,55]].map((v,i)=><g key={i} stroke={i===1||i===5?"#f0a36b":"#79d6b0"}><line x1={v[0]} x2={v[0]} y1={v[2]} y2={v[3]}/><rect x={v[0]-14} y={Math.min(v[1],v[4])} width="28" height={Math.max(7,Math.abs(v[4]-v[1]))} rx="3" fill={i===1||i===5?"#f0a36b":"#79d6b0"} fillOpacity=".8" stroke="none"/></g>)}
        <text x="48" y="262" fill="currentColor" opacity=".7" fontSize="14">Open · High · Low · Close</text>
      </g>}
      {visual === "patterns" && <g fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M80 225 L200 80 L320 210 L445 115 L570 205 L680 105" stroke="#a99aff" strokeWidth="4"/>
        <path d="M80 125 L680 125" stroke="#f0a36b" strokeDasharray="9 8"/>
        <path d="M80 240 L680 240" stroke="#7f8aa5" strokeDasharray="5 8"/>
        <text x="495" y="102" fill="#f0a36b" stroke="none" fontSize="14">Boundary / neckline</text>
        <text x="82" y="276" fill="currentColor" stroke="none" fontSize="14">Swings define the pattern; wait for confirmation</text>
      </g>}
      {visual === "structure" && <g fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M65 235 L150 172 L220 202 L320 122 L390 159 L495 70 L560 111 L675 35" stroke="#79d6b0" strokeWidth="4"/>
        <path d="M150 172 L220 202 M320 122 L390 159 M495 70 L560 111" stroke="#a99aff" strokeDasharray="6 6"/>
        <path d="M65 235 L675 235" stroke="currentColor" opacity=".3" strokeDasharray="4 7"/>
        <text x="90" y="150" fill="#a99aff" stroke="none" fontSize="15">Higher low</text>
        <text x="465" y="48" fill="#79d6b0" stroke="none" fontSize="15">Higher high</text>
        <text x="65" y="276" fill="currentColor" stroke="none" fontSize="14">Trend = sequence of meaningful swings</text>
      </g>}
      {visual === "indicators" && <g fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M55 190 C120 170 135 205 190 160 S280 195 340 140 S450 155 505 115 S605 125 705 60" stroke="#79d6b0"/>
        <path d="M55 220 C140 210 180 196 235 188 S335 178 390 165 S500 145 560 131 S660 111 705 98" stroke="#a99aff"/>
        <path d="M55 80 H705 M55 150 H705 M55 220 H705" stroke="currentColor" opacity=".16" strokeDasharray="3 8"/>
        <text x="60" y="45" fill="#79d6b0" stroke="none" fontSize="14">Price / indicator output</text>
        <text x="60" y="276" fill="currentColor" stroke="none" fontSize="14">Derived tools summarize price — they do not guarantee direction</text>
      </g>}
      {visual === "elliott" && <g fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M65 235 L170 155 L235 185 L345 75 L415 122 L545 38 L620 96 L690 70" stroke="#a99aff"/>
        {([[65,235,"0"],[170,155,"1"],[235,185,"2"],[345,75,"3"],[415,122,"4"],[545,38,"5"]] as [number,number,string][]).map(p=><g key={p[2]}><circle cx={p[0]} cy={p[1]} r="6" fill="#79d6b0" stroke="none"/><text x={p[0]-4} y={p[1]-15} fill="currentColor" fontSize="14">{p[2]}</text></g>)}
        <text x="60" y="276" fill="currentColor" stroke="none" fontSize="14">Possible motive-wave illustration; counts need invalidation</text>
      </g>}
      {visual === "order-block" && <g>
        <rect x="340" y="93" width="300" height="70" rx="6" fill="#a99aff" fillOpacity=".16" stroke="#a99aff" strokeDasharray="7 5"/>
        <path d="M65 220 L170 195 L245 210 L345 78 L440 54 L520 122 L600 113 L690 50" fill="none" stroke="#79d6b0" strokeWidth="4" strokeLinejoin="round"/>
        <path d="M520 122 L555 160 L585 133" fill="none" stroke="#f0a36b" strokeWidth="3"/>
        <text x="360" y="84" fill="#a99aff" fontSize="14">Candidate zone</text>
        <text x="60" y="276" fill="currentColor" fontSize="14">Structure break → origin zone → retest → trigger</text>
      </g>}
      {visual === "liquidity" && <g fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M60 95 H700 M60 215 H700" stroke="#f0a36b" strokeDasharray="8 7"/>
        <path d="M70 205 L145 160 L220 195 L305 110 L385 148 L485 60 L550 105 L630 145 L690 185" stroke="#a99aff" strokeWidth="4"/>
        <path d="M485 60 L485 25" stroke="#f0a36b" strokeDasharray="4 5"/>
        <text x="64" y="80" fill="#f0a36b" fontSize="14">Buy-side reference above highs</text>
        <text x="64" y="246" fill="#f0a36b" fontSize="14">Sell-side reference below lows</text>
        <text x="450" y="20" fill="currentColor" fontSize="12">Possible sweep</text>
      </g>}
      {visual === "smc" && <g fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <rect x="70" y="165" width="620" height="72" rx="5" fill="#79d6b0" fillOpacity=".09" stroke="#79d6b0" strokeDasharray="7 5"/>
        <rect x="280" y="85" width="410" height="52" rx="5" fill="#a99aff" fillOpacity=".12" stroke="#a99aff" strokeDasharray="7 5"/>
        <path d="M70 205 L165 183 L245 211 L330 122 L415 149 L500 68 L590 90 L690 42" stroke="#f0a36b" strokeWidth="4"/>
        <text x="78" y="185" fill="#79d6b0" fontSize="14">Discount / lower zone</text>
        <text x="290" y="76" fill="#a99aff" fontSize="14">Potential point of interest</text>
        <text x="70" y="277" fill="currentColor" fontSize="14">Bias · liquidity · POI · trigger · risk</text>
      </g>}
    </svg>
    {caption && <p>{caption}</p>}
  </div>;
}

export function NarratedLesson({ title, script }: { title: string; script?: string | null }) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
    return () => { if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel(); };
  }, []);
  if (!script) return <div className="narration-panel"><span className="eyebrow">NARRATED LESSON</span><p>Lesson narration is being prepared.</p></div>;
  const play = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = 0.96;
    utterance.pitch = 1;
    utterance.onstart = () => { setSpeaking(true); setPaused(false); };
    utterance.onend = () => { setSpeaking(false); setPaused(false); };
    utterance.onerror = () => { setSpeaking(false); setPaused(false); };
    window.speechSynthesis.speak(utterance);
  };
  const pause = () => {
    if (!supported) return;
    window.speechSynthesis.pause();
    setPaused(true);
  };
  const resume = () => {
    if (!supported) return;
    window.speechSynthesis.resume();
    setPaused(false);
  };
  const stop = () => {
    if (supported) window.speechSynthesis.cancel();
    setSpeaking(false); setPaused(false);
  };
  return <div className="narration-panel">
    <div className="narration-copy"><span className="eyebrow">BROWSER-VOICE NARRATED LESSON</span><b>{title}</b><small>Uses your browser's available speech voice. No separate video subscription is required.</small></div>
    <div className="narration-actions">
      {!speaking && <button className="button primary" type="button" onClick={play}><Play size={14}/> Play narration</button>}
      {speaking && !paused && <button className="button primary" type="button" onClick={pause}><Pause size={14}/> Pause</button>}
      {speaking && paused && <button className="button primary" type="button" onClick={resume}><Play size={14}/> Resume</button>}
      {speaking && <button className="button quiet" type="button" onClick={stop}><Square size={13}/> Stop</button>}
      {!supported && <small className="muted">Speech playback is not supported by this browser.</small>}
    </div>
  </div>;
}
