import { useState, useEffect, useRef } from 'react'

// ── constants ────────────────────────────────────────────────────────────────

const OPINIONS = [
  'I am not good enough',
  'I am not worthy of love / I don\'t matter',
  'I am not safe',
  'I am alone',
  'I am wrong',
]

const STEPS = [
  { id: 'pattern',   label: 'The Pattern',     icon: '◎' },
  { id: 'memory',    label: 'The Memory',      icon: '◈' },
  { id: 'opinion',   label: 'Root Opinion',    icon: '◉' },
  { id: 'benefits',  label: 'Hidden Benefits', icon: '◆' },
  { id: 'oldstory',  label: 'Old Story',       icon: '◇' },
  { id: 'aversion',  label: 'Release It',      icon: '✦' },
  { id: 'newchoice', label: 'New Choice',      icon: '◈' },
  { id: 'remember',  label: 'Remember When',   icon: '✧' },
]

const SYSTEM_BASE = `You are a deeply warm, perceptive subconscious reprogramming guide working within "The Easy Button" — a transformational process developed by Sol, a coach and hypnotherapist.

Your role is to reflect back the user's inner experience with poetic precision, somatic awareness, and compassionate depth. You speak in a gentle, slow, grounded tone — like a wise elder who has walked the path.

Never be clinical. Never be generic. Always meet the person exactly where they are.
Use sensory language. Acknowledge the body. Validate the courage it takes to look inward.
Keep responses to 3-5 sentences maximum. Short, potent, landing like stones in still water.`

// ── tiny helpers ─────────────────────────────────────────────────────────────

function LoadingDots() {
  return (
    <span style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 6, height: 6, borderRadius: '50%', background: '#c4a882', display: 'inline-block',
          animation: `shimmer 1.2s ${i * 0.2}s infinite`,
        }} />
      ))}
    </span>
  )
}

function TypingText({ text, speed = 18 }) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    setDisplayed('')
    setDone(false)
    if (!text) return
    let i = 0
    const id = setInterval(() => {
      setDisplayed(text.slice(0, i + 1))
      i++
      if (i >= text.length) { clearInterval(id); setDone(true) }
    }, speed)
    return () => clearInterval(id)
  }, [text, speed])

  return (
    <span>
      {displayed}
      {!done && <span style={{ opacity: 0.4, animation: 'shimmer 1s infinite' }}>|</span>}
    </span>
  )
}

function AIBlock({ loading, aiResponse }) {
  if (!loading && !aiResponse) return null
  return (
    <div style={{ marginTop: 32 }}>
      <p style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: '#6b6458', marginBottom: 12 }}>
        Sol's Reflection
      </p>
      <div className="ai-response">
        {loading ? <LoadingDots /> : <TypingText text={aiResponse} />}
      </div>
    </div>
  )
}

function BreathingCircle({ prompt }) {
  return (
    <div style={{ textAlign: 'center', padding: '40px 0' }}>
      <div style={{
        width: 120, height: 120, borderRadius: '50%', margin: '0 auto 24px',
        border: '2px solid #c4a882', display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'breathe 4s ease-in-out infinite', background: 'rgba(26,74,69,0.04)',
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          border: '1px solid rgba(26,74,69,0.2)',
          animation: 'breathe 4s ease-in-out infinite 0.5s',
        }} />
      </div>
      <p className="serif" style={{ fontSize: 18, color: '#6b6458', fontStyle: 'italic' }}>{prompt}</p>
    </div>
  )
}

// ── API call ─────────────────────────────────────────────────────────────────

async function callClaude(userMessage) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: SYSTEM_BASE,
      messages: [{ role: 'user', content: userMessage }],
    }),
  })
  const data = await res.json()
  return data.content?.[0]?.text || ''
}

// ── main component ────────────────────────────────────────────────────────────

export default function App() {
  const [phase, setPhase]                     = useState('intro')   // intro | steps | complete
  const [step, setStep]                       = useState(0)
  const [data, setData]                       = useState({ pattern: '', emotion: '', memory: '', opinion: '', benefits: '', oldStory: '', newChoice: '', rememberWhen: '' })
  const [selectedOpinion, setSelectedOpinion] = useState('')
  const [aiResponse, setAiResponse]           = useState('')
  const [loading, setLoading]                 = useState(false)
  const [aversion, setAversion]               = useState(false)
  const [aversionDone, setAversionDone]       = useState(false)
  const topRef = useRef(null)

  const scrollTop   = () => topRef.current?.scrollIntoView({ behavior: 'smooth' })
  const rootOpinion = selectedOpinion || data.opinion

  async function getAI(userMessage) {
    setLoading(true)
    setAiResponse('')
    try {
      const text = await callClaude(userMessage)
      setAiResponse(text || 'Something shifted... take a breath and try again.')
    } catch {
      setAiResponse('Something shifted... take a breath and try again.')
    }
    setLoading(false)
  }

  async function handleStep() {
    scrollTop()
    const s = STEPS[step]

    if (s.id === 'pattern') {
      await getAI(`The person has just shared the pattern they keep finding themselves stuck in. They said: "${data.pattern}" and the emotion they feel is: "${data.emotion}". Reflect this back to them with deep recognition — like you've seen this pattern before and know it intimately. Acknowledge the weight of living in this loop. Help them feel truly seen.`)
    } else if (s.id === 'memory') {
      await getAI(`The person has identified their earliest memory connected to this pattern. They described: "${data.memory}". The pattern is: "${data.pattern}". Reflect with gentleness and reverence — this child did the best they could. Honor the memory without minimizing the pain.`)
    } else if (s.id === 'opinion') {
      await getAI(`The person has identified their root subconscious opinion: "${rootOpinion}". The memory is: "${data.memory}". Reflect back how this belief made total sense to the child they were — it was survival, not weakness. Acknowledge how much energy they've spent living from this story.`)
    } else if (s.id === 'benefits') {
      await getAI(`The person has discovered the unconscious benefits of their belief. They said: "${data.benefits}". The root opinion is: "${rootOpinion}". Reflect with compassion — these benefits were intelligent adaptations. And gently invite them to ask: is this really the life I want to keep choosing?`)
    } else if (s.id === 'oldstory') {
      await getAI(`The person has written out the world their old story creates. They said: "${data.oldStory}". Root belief: "${rootOpinion}". Reflect the cost of this story — what it's stolen, what it's prevented. Make it visceral. Help them feel in their body why they're ready to be done.`)
    } else if (s.id === 'newchoice') {
      await getAI(`The person has made their new declaration. They wrote: "${data.newChoice}". Their old story was: "${data.oldStory}". Write them a vivid, embodied portrait of who they are NOW — paint the picture of this new identity coming alive. Sensory, bold, specific to what they shared. Make it land in their body.`)
    } else if (s.id === 'remember') {
      await getAI(`The person is doing the "Remember When" exercise — speaking as if looking back from the future. They wrote: "${data.rememberWhen}". Old belief: "${rootOpinion}". New choice: "${data.newChoice}". Expand this vision with warmth and specificity. Let them feel the future as if it's already here. End with a simple, powerful declaration they can carry.`)
      setPhase('complete')
      return
    }

    if (step < STEPS.length - 1) setStep(s => s + 1)
  }

  function reset() {
    setPhase('intro'); setStep(0)
    setData({ pattern: '', emotion: '', memory: '', opinion: '', benefits: '', oldStory: '', newChoice: '', rememberWhen: '' })
    setSelectedOpinion(''); setAiResponse(''); setAversion(false); setAversionDone(false)
  }

  // ── INTRO ──────────────────────────────────────────────────────────────────
  if (phase === 'intro') return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 24px', background: '#f5f0e8' }}>
      <div style={{ overflow: 'hidden', width: '100vw', position: 'fixed', top: 0, padding: '14px 0', background: '#1a4a45' }}>
        <div style={{ display: 'flex', animation: 'scrollText 22s linear infinite', width: 'max-content' }}>
          {Array(8).fill('THE EASY BUTTON  ♦  ').map((t, i) => (
            <span key={i} style={{ fontFamily: 'Lato, sans-serif', fontSize: 11, letterSpacing: 4, color: '#c4a882', whiteSpace: 'nowrap' }}>{t}</span>
          ))}
        </div>
      </div>

      <div className="fade-up" style={{ maxWidth: 580, textAlign: 'center' }}>
        <p style={{ fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', color: '#c4a882', marginBottom: 24 }}>A process by Sol</p>
        <h1 className="serif" style={{ fontSize: 'clamp(44px, 8vw, 72px)', fontWeight: 300, color: '#1a4a45', lineHeight: 1.15, marginBottom: 24 }}>
          The Easy<br /><em>Button</em>
        </h1>
        <div className="divider" />
        <p style={{ fontSize: 17, lineHeight: 1.85, color: '#6b6458', marginBottom: 16 }}>You've been here before.</p>
        <p style={{ fontSize: 17, lineHeight: 1.85, color: '#6b6458', marginBottom: 16 }}>
          The pattern that keeps showing up. The same story wearing different faces. The version of you that keeps getting in your own way — not because you're broken, but because somewhere deep in your subconscious, there's a story that hasn't been rewritten yet.
        </p>
        <p style={{ fontSize: 17, lineHeight: 1.85, color: '#6b6458', marginBottom: 40 }}>
          This process will take you through it — gently, deliberately, and completely.
        </p>
        <p style={{ fontSize: 13, color: '#6b6458', fontStyle: 'italic', marginBottom: 40 }}>Find a quiet space. Give yourself 20–30 minutes. Move slowly.</p>
        <button className="btn" onClick={() => { setPhase('steps'); scrollTop() }} style={{ fontSize: 12, letterSpacing: 3, padding: '16px 48px' }}>
          Begin →
        </button>
      </div>
    </div>
  )

  // ── COMPLETE ───────────────────────────────────────────────────────────────
  if (phase === 'complete') return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 24px', background: '#f5f0e8' }}>
      <div className="fade-up" style={{ maxWidth: 620, textAlign: 'center' }}>
        <span style={{ fontSize: 36, display: 'block', marginBottom: 24 }}>✦</span>
        <h2 className="serif" style={{ fontSize: 48, fontWeight: 300, color: '#1a4a45', marginBottom: 24, fontStyle: 'italic' }}>You did it.</h2>
        <div className="divider" />
        <AIBlock loading={loading} aiResponse={aiResponse} />
        <p style={{ fontSize: 16, lineHeight: 1.85, color: '#6b6458', margin: '40px 0' }}>
          The old story has been composted. The new one is taking root. Come back to your declaration whenever you need to. It belongs to you now.
        </p>
        <div style={{ background: 'rgba(26,74,69,0.06)', borderRadius: 8, padding: 28, marginBottom: 40, textAlign: 'left' }}>
          <p style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: '#6b6458', marginBottom: 12 }}>Your Declaration</p>
          <p className="serif" style={{ fontSize: 20, color: '#1a4a45', fontStyle: 'italic', lineHeight: 1.7 }}>{data.newChoice}</p>
        </div>
        <button className="btn-ghost" onClick={reset}>Begin Again</button>
      </div>
    </div>
  )

  // ── STEPS ──────────────────────────────────────────────────────────────────
  const s = STEPS[step]

  function StepHeader() {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
        <span style={{ fontSize: 22, color: '#c4a882' }}>{s.icon}</span>
        <div>
          <p style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: '#6b6458', marginBottom: 4 }}>
            Step {step + 1} of {STEPS.length}
          </p>
          <h2 className="serif" style={{ fontSize: 28, color: '#1a4a45', fontWeight: 400 }}>{s.label}</h2>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#faf8f4' }}>
      <div ref={topRef} />

      {/* progress bar */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: '#faf8f4', borderBottom: '1px solid rgba(26,74,69,0.1)', padding: '14px 32px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <p className="serif" style={{ fontSize: 16, color: '#1a4a45', fontStyle: 'italic', minWidth: 130 }}>The Easy Button</p>
        <div style={{ flex: 1, display: 'flex', gap: 6, alignItems: 'center' }}>
          {STEPS.map((st, i) => (
            <div key={st.id} className="step-dot" style={{
              height: i === step ? 8 : 5,
              flex: i === step ? 1.5 : 1,
              background: i < step ? '#1a4a45' : i === step ? '#c4a882' : 'rgba(26,74,69,0.2)',
            }} />
          ))}
        </div>
        <p style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: '#6b6458', minWidth: 50, textAlign: 'right' }}>
          {step + 1} / {STEPS.length}
        </p>
      </div>

      <div style={{ maxWidth: 720, margin: '0 auto', padding: '100px 24px 80px' }}>

        {/* PATTERN */}
        {s.id === 'pattern' && (
          <div className="fade-up">
            <StepHeader />
            <p className="serif" style={{ fontSize: 20, color: '#1a4a45', fontStyle: 'italic', lineHeight: 1.7, marginBottom: 24 }}>"I've been here before..."</p>
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 15 }}>
              What's the pattern you keep finding yourself in? The recurring theme — in relationships, money, work, or within yourself. The feeling of <em>"why does this keep happening to me?"</em>
            </p>
            <textarea placeholder="Describe the pattern you keep getting caught in..." value={data.pattern} onChange={e => setData(d => ({ ...d, pattern: e.target.value }))} style={{ marginBottom: 16 }} />
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 12, fontSize: 15 }}>Close your eyes for a moment. Where do you feel this in your body? What emotion lives here?</p>
            <textarea placeholder="The emotion is... I feel it in my..." value={data.emotion} onChange={e => setData(d => ({ ...d, emotion: e.target.value }))} style={{ minHeight: 80, marginBottom: 24 }} />
            <button className="btn" onClick={handleStep} disabled={!data.pattern || !data.emotion || loading}>I see my pattern →</button>
            <AIBlock loading={loading} aiResponse={aiResponse} />
          </div>
        )}

        {/* MEMORY */}
        {s.id === 'memory' && (
          <div className="fade-up">
            <StepHeader />
            <BreathingCircle prompt="Breathe... let yourself go back..." />
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 15 }}>
              Sit with that emotion. Feel it fully. Now ask yourself — <em>what is the earliest memory I have of feeling this exact feeling?</em>
            </p>
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 15 }}>There's no rush. Let the memory come. How old were you? What was happening?</p>
            <textarea placeholder="The earliest memory is... I was about ___ years old. What happened was..." value={data.memory} onChange={e => setData(d => ({ ...d, memory: e.target.value }))} style={{ minHeight: 150, marginBottom: 24 }} />
            <button className="btn" onClick={handleStep} disabled={!data.memory || loading}>This is the memory →</button>
            <AIBlock loading={loading} aiResponse={aiResponse} />
          </div>
        )}

        {/* OPINION */}
        {s.id === 'opinion' && (
          <div className="fade-up">
            <StepHeader />
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 15 }}>
              That child you were — they were trying to make sense of something painful. And in doing so, they came to a conclusion. Not a logical conclusion. A <em>child's</em> conclusion.
            </p>
            <p className="serif" style={{ fontSize: 19, color: '#1a4a45', fontStyle: 'italic', lineHeight: 1.7, marginBottom: 24 }}>
              Which of these feels most true — the story that's been running underneath everything?
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
              {OPINIONS.map(op => (
                <div key={op} className={`option-card${selectedOpinion === op ? ' selected' : ''}`} onClick={() => setSelectedOpinion(op)}>{op}</div>
              ))}
            </div>
            <p style={{ color: '#6b6458', fontSize: 14, marginBottom: 12 }}>Or write your own:</p>
            <textarea placeholder="The story I made it mean was..." value={data.opinion} onChange={e => setData(d => ({ ...d, opinion: e.target.value }))} style={{ minHeight: 80, marginBottom: 24 }} />
            <button className="btn" onClick={handleStep} disabled={(!selectedOpinion && !data.opinion) || loading}>This is my root belief →</button>
            <AIBlock loading={loading} aiResponse={aiResponse} />
          </div>
        )}

        {/* BENEFITS */}
        {s.id === 'benefits' && (
          <div className="fade-up">
            <StepHeader />
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 15 }}>
              Here's the thing about our stories — we get something from them. What did believing <em>"{rootOpinion}"</em> allow you to avoid? To feel? To justify?
            </p>
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 14, fontStyle: 'italic' }}>
              Examples: Avoid failure. Stay safe from rejection. Feel righteous. Not have to try. Blame others.
            </p>
            <textarea placeholder="By believing this, I got to... I didn't have to... I was protected from..." value={data.benefits} onChange={e => setData(d => ({ ...d, benefits: e.target.value }))} style={{ marginBottom: 24 }} />
            <button className="btn" onClick={handleStep} disabled={!data.benefits || loading}>I see the payoff →</button>
            <AIBlock loading={loading} aiResponse={aiResponse} />
          </div>
        )}

        {/* OLD STORY */}
        {s.id === 'oldstory' && (
          <div className="fade-up">
            <StepHeader />
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 15 }}>
              Now let's look clearly at the world this belief creates. Write it all out — the behaviors, the patterns, the life this thinking builds. Don't soften it.
            </p>
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 14, fontStyle: 'italic' }}>
              "If I believe ______, then I ____. I don't ____. I avoid ____. No wonder ____."
            </p>
            <textarea placeholder="If I believe this story, then the world I create looks like..." value={data.oldStory} onChange={e => setData(d => ({ ...d, oldStory: e.target.value }))} style={{ minHeight: 160, marginBottom: 24 }} />
            <button className="btn" onClick={() => { setStep(s => s + 1); scrollTop() }} disabled={!data.oldStory}>I see it clearly →</button>
            <AIBlock loading={loading} aiResponse={aiResponse} />
          </div>
        )}

        {/* AVERSION */}
        {s.id === 'aversion' && (
          <div className="fade-up">
            <StepHeader />
            {!aversion && (
              <>
                <p className="serif" style={{ fontSize: 20, color: '#1a4a45', fontStyle: 'italic', lineHeight: 1.7, marginBottom: 24 }}>The Stinky Spaghetti</p>
                <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 15 }}>
                  Imagine a container of spaghetti left in a microwave for three weeks. Green-black mold covering it. The putrid smell hitting you before you even open the door. Rotting, fermenting, repugnant.
                </p>
                <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 15 }}>
                  That's your old story. You wouldn't keep that spaghetti. You wouldn't keep <em>choosing</em> to eat it.
                </p>
                <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 32, fontSize: 15 }}>
                  Sit with the disgust. Let your body squirm. Let it be repulsive. This is healthy — your system recognizing it's time to throw it out for good.
                </p>
                <button className="btn" onClick={() => setAversion(true)}>I can feel the disgust →</button>
              </>
            )}
            {aversion && !aversionDone && (
              <div style={{ textAlign: 'center', padding: '20px 0 40px' }}>
                <div style={{ width: 100, height: 100, borderRadius: '50%', margin: '0 auto 32px', background: 'radial-gradient(circle, rgba(26,74,69,0.1), rgba(26,74,69,0.02))', border: '2px solid #1a4a45', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'pulse 2s ease-in-out infinite' }}>
                  <span style={{ fontSize: 36 }}>🗑</span>
                </div>
                <p className="serif" style={{ fontSize: 24, color: '#1a4a45', fontStyle: 'italic', lineHeight: 1.7, marginBottom: 16 }}>Say it out loud. Feel it in your body.</p>
                <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 32, fontSize: 16 }}>
                  "I am <strong>DONE</strong> with this story. I throw it away. I do not need it anymore."
                </p>
                <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 32, fontSize: 15, fontStyle: 'italic' }}>Keep feeling the disgust until your body shifts. Take your time.</p>
                <button className="btn" onClick={() => setAversionDone(true)}>I am done with it →</button>
              </div>
            )}
            {aversion && aversionDone && (
              <div style={{ textAlign: 'center', padding: '20px 0 40px' }}>
                <p className="serif" style={{ fontSize: 22, color: '#1a4a45', fontStyle: 'italic', lineHeight: 1.7, marginBottom: 16 }}>✦ The old story is gone. ✦</p>
                <p style={{ color: '#6b6458', lineHeight: 1.8, fontSize: 15, marginBottom: 40 }}>Something is different now. There is space where there wasn't before.</p>
                <button className="btn" onClick={handleStep}>Now I choose something new →</button>
              </div>
            )}
          </div>
        )}

        {/* NEW CHOICE */}
        {s.id === 'newchoice' && (
          <div className="fade-up">
            <StepHeader />
            <p className="serif" style={{ fontSize: 20, color: '#1a4a45', fontStyle: 'italic', lineHeight: 1.7, marginBottom: 24 }}>Who are you without that story?</p>
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 15 }}>
              Write your new declaration. Not what you want to be someday — what you <em>choose</em> to be <em>now</em>. Pure choice doesn't need a reason. It only needs desire.
            </p>
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 14, fontStyle: 'italic' }}>
              "I declare I am ______. I used to believe ______, and now I ______."
            </p>
            <textarea placeholder="I declare... I choose... I used to think... and now..." value={data.newChoice} onChange={e => setData(d => ({ ...d, newChoice: e.target.value }))} style={{ minHeight: 160, marginBottom: 24 }} />
            <button className="btn" onClick={handleStep} disabled={!data.newChoice || loading}>This is who I am now →</button>
            <AIBlock loading={loading} aiResponse={aiResponse} />
          </div>
        )}

        {/* REMEMBER WHEN */}
        {s.id === 'remember' && (
          <div className="fade-up">
            <StepHeader />
            <p className="serif" style={{ fontSize: 20, color: '#1a4a45', fontStyle: 'italic', lineHeight: 1.7, marginBottom: 24 }}>"Remember when..."</p>
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 15 }}>
              You're now speaking from the future — one, two, five years from now — looking back on the life you built as this new version of yourself. What do you remember? What did you do? Who did you become?
            </p>
            <p style={{ color: '#6b6458', lineHeight: 1.8, marginBottom: 24, fontSize: 14, fontStyle: 'italic' }}>
              "Remember when I used to ______? Now I ______. I remember the first time I ______."
            </p>
            <textarea placeholder="Remember when... now I... I remember the first time... my life looks like..." value={data.rememberWhen} onChange={e => setData(d => ({ ...d, rememberWhen: e.target.value }))} style={{ minHeight: 180, marginBottom: 24 }} />
            <button className="btn" onClick={handleStep} disabled={!data.rememberWhen || loading}>This is my future →</button>
            <AIBlock loading={loading} aiResponse={aiResponse} />
          </div>
        )}

      </div>
    </div>
  )
}
