import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Dices,
  ExternalLink,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Target,
  Wind,
  X,
} from "lucide-react";

const activities = [
  { id: "bubbles", title: "Bubble wrap", eyebrow: "A classic for a reason", icon: "🫧", tint: "pink", component: BubbleWrap },
  { id: "sketch", title: "Neon sketchpad", eyebrow: "Make a little mess", icon: "🎨", tint: "purple", component: Sketchpad },
  { id: "reaction", title: "Reaction time", eyebrow: "How quick are you?", icon: "⚡", tint: "yellow", component: ReactionTest },
  { id: "breathing", title: "Breathing space", eyebrow: "Take a tiny reset", icon: "🌬️", tint: "blue", component: BreathingReset },
  { id: "cps", title: "Click sprint", eyebrow: "Five seconds. Go.", icon: "👆", tint: "orange", component: ClickSprint },
  { id: "trivia", title: "Brain tickler", eyebrow: "A riddle for your brain", icon: "🧠", tint: "green", component: Trivia },
  { id: "teleport", title: "Internet time machine", eyebrow: "Somewhere wonderfully weird", icon: "🪄", tint: "purple", component: Teleport },
  { id: "dice", title: "Decision dice", eyebrow: "Let fate pick your next move", icon: "🎲", tint: "blue", component: DecisionDice },
];

const launchSites = [
  {
    name: "Sandspiel",
    type: "A tiny world made of sand",
    description: "Paint with sand, water, plants, and fire. See what happens when they meet.",
    url: "https://sandspiel.club/",
    icon: "🏜️",
    color: "#f7e6cc",
  },
  {
    name: "Pointer Pointer",
    type: "People pointing at things",
    description: "Move your cursor. The internet will find someone who knows exactly where it is.",
    url: "https://pointerpointer.com/",
    icon: "👉",
    color: "#e6e2fc",
  },
  {
    name: "Patatap",
    type: "Your keyboard is an instrument",
    description: "A portable animation and sound kit. Tap keys and make a little noise.",
    url: "https://patatap.com/",
    icon: "🎹",
    color: "#d8f1eb",
  },
];

const riddles = [
  { question: "What has a face and two hands, but no arms or legs?", answers: ["A clock", "A painting", "A robot"], correct: 0, note: "Right on time — it's a clock." },
  { question: "What gets wetter the more it dries?", answers: ["A sponge", "A towel", "Rain"], correct: 1, note: "A towel does the drying and gets wetter doing it." },
  { question: "What has lots of teeth but never bites?", answers: ["A shark", "A zipper", "A comb"], correct: 2, note: "It's a comb. Keep those brain gears turning!" },
  { question: "What can travel around the world while staying in one corner?", answers: ["A stamp", "A map", "A cloud"], correct: 0, note: "A stamp gets around!" },
  { question: "The more you take, the more you leave behind. What are they?", answers: ["Photographs", "Footsteps", "Bites"], correct: 1, note: "Footsteps. You're on a roll." },
];

const diceIdeas = [
  "Stretch like a cat for 20 seconds.",
  "Find something nearby in your favorite color.",
  "Make up a name for the nearest object.",
  "Do your best dramatic movie-trailer voice.",
  "Look out a window and spot three tiny details.",
  "Send someone a message just to say hi.",
  "Draw a tiny star somewhere on your page.",
  "Take three deep breaths, then roll again.",
];

function playTone({ frequency = 440, duration = 0.08, type = "sine", volume = 0.08, slide = 0 } = {}) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, frequency + slide), context.currentTime + duration);
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
    oscillator.onended = () => context.close();
  } catch (error) {
    console.warn("Audio playback is unavailable.", error);
  }
}

function App() {
  const [active, setActive] = useState(null);
  const [previousId, setPreviousId] = useState(null);
  const [streak, setStreak] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const pickActivity = useCallback((excludeId = previousId) => {
    const choices = activities.filter((activity) => activity.id !== excludeId);
    const next = choices[Math.floor(Math.random() * choices.length)];
    setActive(next);
    setPreviousId(next.id);
    setStreak((count) => count + 1);
    setHasStarted(true);
    playTone({ frequency: 480, duration: 0.08, slide: 180, volume: 0.035 });
  }, [previousId]);

  const goHome = () => {
    setActive(null);
    setHasStarted(false);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={goHome} aria-label="The Bored Button home">
          <span className="brand-mark" aria-hidden="true">●</span>
          <span>The Bored Button</span>
        </button>
        <div className="topbar-right">
          {streak > 0 && (
            <div className="streak-pill" aria-label={`${streak} activities tried this session`}>
              <span>✨</span><strong>{streak}</strong><span className="streak-label">tried</span>
            </div>
          )}
          {hasStarted && (
            <button className="still-bored" type="button" onClick={() => pickActivity(active?.id)}>
              Still bored? <ArrowRight size={15} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </header>

      <main className={active ? "main-content has-activity" : "main-content"}>
        <AnimatePresence mode="wait" initial={false}>
          {active ? (
            <motion.section
              className="activity-stage"
              key={active.id}
              initial={{ opacity: 0, y: 22, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.99 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              aria-live="polite"
            >
              <button className="back-link" type="button" onClick={goHome}>
                <ArrowLeft size={16} /> Back to the button
              </button>
              <div className="activity-heading">
                <span className={`activity-icon ${active.tint}`} aria-hidden="true">{active.icon}</span>
                <div>
                  <p className="eyebrow">{active.eyebrow}</p>
                  <h1>{active.title}</h1>
                </div>
              </div>
              <div className={`activity-card activity-${active.id}`}>
                <active.component />
              </div>
              <p className="another-hint">Not your thing? <button type="button" onClick={() => pickActivity(active.id)}>Try something else <ArrowRight size={14} /></button></p>
            </motion.section>
          ) : (
            <motion.section
              className="hero"
              key="hero"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <div className="hero-copy">
                <span className="hero-kicker"><Sparkles size={14} /> A tiny cure for the blahs</span>
                <h1>Feeling <span>bored?</span></h1>
                <p>One little click. A whole new thing to do.<br className="desktop-break" /> Go on — see where it takes you.</p>
              </div>
              <motion.button
                type="button"
                className="bored-button"
                onClick={() => pickActivity(null)}
                whileTap={{ scale: 0.92, y: 8 }}
                transition={{ type: "spring", stiffness: 420, damping: 16 }}
                aria-label="Find something fun to do"
              >
                <span className="button-shine" />
                <span className="button-label">BORED</span>
                <span className="button-sub">press me</span>
              </motion.button>
              <div className="hero-footer"><span className="tiny-spark">✳</span> No sign-up. No pressure. Just play.</div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
      <footer className="site-footer">
        <span>Made for your in-between moments</span>
        <span className="footer-heart">with a little <span>♥</span></span>
      </footer>
    </div>
  );
}

function BubbleWrap() {
  const [popped, setPopped] = useState(() => new Set());
  const pop = (index) => {
    if (popped.has(index)) return;
    setPopped((old) => new Set(old).add(index));
    playTone({ frequency: 210 + Math.random() * 110, duration: 0.055, type: "triangle", slide: -100, volume: 0.07 });
  };
  const reset = () => setPopped(new Set());

  return (
    <div className="bubble-content">
      <div className="toy-topline"><span>Pop away, one satisfying bubble at a time.</span><span className="bubble-count">{popped.size} <span>/ 48 popped</span></span></div>
      <div className="bubble-grid" aria-label="Bubble wrap sheet">
        {Array.from({ length: 48 }, (_, index) => (
          <button key={index} className={`bubble ${popped.has(index) ? "popped" : ""}`} onClick={() => pop(index)} aria-label={popped.has(index) ? "Popped bubble" : "Pop bubble"} disabled={popped.has(index)}>
            <span />
          </button>
        ))}
      </div>
      <button className="text-action" type="button" onClick={reset}><RotateCcw size={14} /> Reset sheet</button>
    </div>
  );
}

function Sketchpad() {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const previousRef = useRef(null);
  const hueRef = useRef(0);
  const [brush, setBrush] = useState(8);

  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const previous = document.createElement("canvas");
      previous.width = canvas.width;
      previous.height = canvas.height;
      previous.getContext("2d").drawImage(canvas, 0, 0);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, rect.width * ratio);
      canvas.height = Math.max(1, rect.height * ratio);
      const ctx = canvas.getContext("2d");
      ctx.scale(ratio, ratio);
      if (previous.width && previous.height) ctx.drawImage(previous, 0, 0, previous.width, previous.height, 0, 0, rect.width, rect.height);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const pointFromEvent = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const start = (event) => {
    event.preventDefault();
    canvasRef.current.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    previousRef.current = pointFromEvent(event);
    paintDot(previousRef.current);
  };
  const paintDot = (point) => {
    const ctx = canvasRef.current.getContext("2d");
    const hue = hueRef.current++ % 360;
    ctx.beginPath();
    ctx.fillStyle = `hsl(${hue} 100% 62%)`;
    ctx.shadowColor = `hsl(${hue} 100% 62%)`;
    ctx.shadowBlur = brush * 2.8;
    ctx.arc(point.x, point.y, brush / 2, 0, Math.PI * 2);
    ctx.fill();
  };
  const move = (event) => {
    if (!drawingRef.current) return;
    event.preventDefault();
    const point = pointFromEvent(event);
    const ctx = canvasRef.current.getContext("2d");
    const hue = hueRef.current++ % 360;
    ctx.beginPath();
    ctx.moveTo(previousRef.current.x, previousRef.current.y);
    ctx.lineTo(point.x, point.y);
    ctx.strokeStyle = `hsl(${hue} 100% 62%)`;
    ctx.lineWidth = brush;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = `hsl(${hue} 100% 62%)`;
    ctx.shadowBlur = brush * 2.8;
    ctx.stroke();
    previousRef.current = point;
  };
  const end = () => { drawingRef.current = false; previousRef.current = null; };
  const clear = () => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.getContext("2d").clearRect(0, 0, rect.width * ratio, rect.height * ratio);
  };

  return (
    <div className="sketch-content">
      <div className="sketch-toolbar">
        <label htmlFor="brush-size">Brush <span>{brush}px</span></label>
        <input id="brush-size" type="range" min="3" max="26" value={brush} onChange={(event) => setBrush(Number(event.target.value))} />
        <button className="sketch-clear" type="button" onClick={clear}><X size={14} /> Clear</button>
      </div>
      <div className="canvas-wrap">
        <canvas ref={canvasRef} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} aria-label="Draw neon lines on the sketchpad" />
        <span className="canvas-hint">draw something lovely ✳</span>
      </div>
    </div>
  );
}

function ReactionTest() {
  const [phase, setPhase] = useState("ready");
  const [best, setBest] = useState(() => {
    try { return Number(localStorage.getItem("bored-best-reaction")) || null; } catch { return null; }
  });
  const [result, setResult] = useState(null);
  const timer = useRef(null);
  const startedAt = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    clearTimeout(timer.current);
    setResult(null);
    setPhase("waiting");
    timer.current = setTimeout(() => {
      startedAt.current = performance.now();
      setPhase("go");
    }, 1400 + Math.random() * 2600);
  };
  const tap = () => {
    if (phase === "ready" || phase === "result") return start();
    if (phase === "waiting") {
      clearTimeout(timer.current);
      setPhase("too-soon");
      return;
    }
    if (phase === "go") {
      const time = Math.round(performance.now() - startedAt.current);
      setResult(time);
      setPhase("result");
      setBest((current) => {
        const nextBest = current === null ? time : Math.min(current, time);
        try { localStorage.setItem("bored-best-reaction", String(nextBest)); } catch { /* Storage is optional. */ }
        return nextBest;
      });
      playTone({ frequency: 700, duration: 0.1, volume: 0.04 });
    }
  };
  return (
    <div className="reaction-content">
      <p className="toy-instruction">Wait for green, then tap as fast as you can.</p>
      <button type="button" onClick={tap} className={`reaction-zone ${phase}`} aria-live="polite">
        <span className="reaction-dot" />
        <strong>{phase === "ready" ? "Tap to start" : phase === "waiting" ? "Wait for it..." : phase === "go" ? "TAP NOW!" : phase === "too-soon" ? "Too soon! Tap to try again" : `${result} ms — tap to go again`}</strong>
        {phase === "result" && <span className="reaction-result">Your reflexes are looking sharp.</span>}
      </button>
      <div className="reaction-best"><Target size={16} /> Personal best <strong>{best ? `${best} ms` : "—"}</strong></div>
    </div>
  );
}

function BreathingReset() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [phase, setPhase] = useState("Breathe in");
  const timerRef = useRef(null);
  useEffect(() => () => clearInterval(timerRef.current), []);
  const start = () => {
    if (running) {
      clearInterval(timerRef.current);
      setRunning(false);
      setSeconds(60);
      setPhase("Breathe in");
      return;
    }
    setRunning(true);
    setSeconds(60);
    setPhase("Breathe in");
    let tick = 0;
    timerRef.current = setInterval(() => {
      tick += 1;
      setSeconds(Math.max(0, 60 - tick));
      if (tick >= 60) {
        clearInterval(timerRef.current);
        setRunning(false);
        setPhase("Lovely work");
        return;
      }
      setPhase(Math.floor(tick / 4) % 2 === 0 ? "Breathe in" : "Breathe out");
    }, 1000);
  };
  return (
    <div className={`breathing-content ${running ? "is-running" : ""}`}>
      <div className="breathing-orbit"><div className="breathing-circle"><span>{running ? phase : "A little space"}</span></div></div>
      <p className="breathing-copy">{running ? `${seconds} seconds left · follow the circle` : "A one-minute reset for your mind and shoulders."}</p>
      <button className="primary-action" type="button" onClick={start}>{running ? "End session" : seconds === 0 ? "Breathe again" : "Start breathing"} <Wind size={16} /></button>
    </div>
  );
}

function ClickSprint() {
  const [state, setState] = useState("ready");
  const [count, setCount] = useState(0);
  const [seconds, setSeconds] = useState(5);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);
  const start = () => {
    clearInterval(timer.current);
    setCount(0);
    setSeconds(5);
    setState("playing");
    const endAt = Date.now() + 5000;
    timer.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) {
        clearInterval(timer.current);
        setState("done");
      }
    }, 100);
  };
  const click = () => {
    if (state === "ready" || state === "done") start();
    else if (state === "playing") {
      setCount((value) => value + 1);
      playTone({ frequency: 430, duration: 0.025, volume: 0.015 });
    }
  };
  return (
    <div className="cps-content">
      <div className="cps-score"><strong>{count}</strong><span>clicks</span></div>
      <button className={`cps-target ${state}`} type="button" onClick={click} disabled={state === "done"}>
        {state === "ready" ? "Start clicking" : state === "playing" ? "CLICK!" : "Time's up!"}
      </button>
      <div className="cps-bottom">
        <span className="timer-readout"><Clock3 size={15} /> {state === "ready" ? "5 seconds" : state === "done" ? `${(count / 5).toFixed(1)} clicks per second` : `${seconds}s left`}</span>
        {state === "done" && <button className="text-action" type="button" onClick={start}><RotateCcw size={14} /> Play again</button>}
      </div>
    </div>
  );
}

function Trivia() {
  const [riddleIndex, setRiddleIndex] = useState(() => Math.floor(Math.random() * riddles.length));
  const [answer, setAnswer] = useState(null);
  const riddle = riddles[riddleIndex];
  const next = () => {
    setRiddleIndex((index) => (index + 1 + Math.floor(Math.random() * (riddles.length - 1))) % riddles.length);
    setAnswer(null);
  };
  return (
    <div className="trivia-content">
      <span className="trivia-tag"><Lightbulb size={14} /> QUICK RIDDLE</span>
      <h2>{riddle.question}</h2>
      <div className="answer-list">
        {riddle.answers.map((option, index) => (
          <button key={option} type="button" className={`answer-option ${answer !== null && index === riddle.correct ? "correct" : ""} ${answer === index && index !== riddle.correct ? "incorrect" : ""}`} onClick={() => setAnswer(index)} disabled={answer !== null}>
            <span className="answer-letter">{String.fromCharCode(65 + index)}</span>{option}
            {answer !== null && index === riddle.correct && <Check size={17} className="answer-check" />}
          </button>
        ))}
      </div>
      {answer !== null && <div className={`trivia-feedback ${answer === riddle.correct ? "right" : "wrong"}`}>{answer === riddle.correct ? "You got it! " : "Not quite. "}{riddle.note}<button type="button" onClick={next}>Next riddle <ArrowRight size={14} /></button></div>}
    </div>
  );
}

function Teleport() {
  return (
    <div className="teleport-content">
      <p className="toy-instruction">Three curious corners of the internet, just a click away.</p>
      <div className="site-card-list">
        {launchSites.map((site, index) => (
          <article className="site-card" key={site.name}>
            <div className="site-art" style={{ backgroundColor: site.color }}><span>{site.icon}</span><small>0{index + 1}</small></div>
            <div className="site-copy"><span className="site-type">{site.type}</span><h2>{site.name}</h2><p>{site.description}</p></div>
            <a href={site.url} target="_blank" rel="noopener noreferrer" className="launch-link">Launch <ArrowUpRight size={15} /><span className="sr-only"> in a new tab</span></a>
          </article>
        ))}
      </div>
      <p className="external-note"><ExternalLink size={13} /> Opens a playful new tab, no broken previews.</p>
    </div>
  );
}

function DecisionDice() {
  const [idea, setIdea] = useState(null);
  const [rolling, setRolling] = useState(false);
  const roll = () => {
    if (rolling) return;
    setRolling(true);
    playTone({ frequency: 300, duration: 0.18, slide: 360, type: "triangle", volume: 0.04 });
    setTimeout(() => {
      setIdea(diceIdeas[Math.floor(Math.random() * diceIdeas.length)]);
      setRolling(false);
    }, 480);
  };
  return (
    <div className="dice-content">
      <motion.div className="dice-illustration" animate={rolling ? { rotate: [0, -18, 22, -12, 0], y: [0, -15, 0, -10, 0] } : { rotate: 0, y: 0 }} transition={{ duration: 0.48 }}>
        <Dices size={70} strokeWidth={1.5} />
      </motion.div>
      <p className="dice-label">{idea ? "YOUR TINY QUEST" : "CAN'T PICK A THING?"}</p>
      <h2>{idea || "Let the dice decide."}</h2>
      <button className="primary-action" type="button" onClick={roll} disabled={rolling}>{rolling ? "Rolling..." : idea ? "Roll again" : "Roll for an idea"} <Dices size={16} /></button>
    </div>
  );
}

export default App;
