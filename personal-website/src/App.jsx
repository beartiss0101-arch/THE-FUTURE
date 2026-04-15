import { useMemo, useState } from 'react'
import './App.css'

const MIN_STAT = 0
const MAX_STAT = 12
const END_AGE = 80
const START_AGE = 25
const TOTAL_YEARS = END_AGE - START_AGE
const START_STATS = { health: 6, money: 6, time: 6, material: 6 }

const STAT_LABELS = {
  health: '❤️ 健康',
  money: '💰 金錢',
  time: '⏰ 時間',
  material: '🏡 物質生活',
}

const CATEGORY_LABELS = {
  work: '💼 工作類',
  life: '🍵 生活類',
  growth: '🌱 成長類',
  relation: '🤝 關係類',
}
const CARD_ART = {
  1: { symbol: 'PROMOTE', toneA: '#ffe4d4', toneB: '#ffc9aa', accent: '#d97757', pattern: 'bars', note: '升職機會' },
  2: { symbol: 'STEADY', toneA: '#ffeedd', toneB: '#ffd7b5', accent: '#b98757', pattern: 'ring', note: '穩定節奏' },
  3: { symbol: 'SIDEJOB', toneA: '#ffe7d9', toneB: '#ffcfbd', accent: '#c26f4e', pattern: 'diagonal', note: '兼職接案' },
  4: { symbol: 'SWITCH', toneA: '#ffe8de', toneB: '#ffcab0', accent: '#bd6b52', pattern: 'split', note: '轉職重來' },
  5: { symbol: 'GLOBAL', toneA: '#ffe5d8', toneB: '#ffc3a5', accent: '#cf6f45', pattern: 'orb', note: '海外邀約' },
  6: { symbol: 'FIT', toneA: '#e9f8df', toneB: '#cde9bd', accent: '#66924f', pattern: 'zigzag', note: '開始健身' },
  7: { symbol: 'SHOP', toneA: '#ffe4ea', toneB: '#ffd0dc', accent: '#b86f88', pattern: 'dots', note: '報復性消費' },
  8: { symbol: 'COOK', toneA: '#fff4dc', toneB: '#ffe0a7', accent: '#c18b36', pattern: 'bars', note: '自己下廚' },
  9: { symbol: 'MOVE', toneA: '#f5eadf', toneB: '#e8d5be', accent: '#967550', pattern: 'split', note: '換好住處' },
  10: { symbol: 'BINGE', toneA: '#eadff8', toneB: '#d6c5ef', accent: '#7d65a7', pattern: 'ring', note: '熬夜放空' },
  11: { symbol: 'LEARN', toneA: '#e6f3ff', toneB: '#c7e3ff', accent: '#5c7fa7', pattern: 'bars', note: '報名進修' },
  12: { symbol: 'SKILL', toneA: '#e8f5f0', toneB: '#cce8dc', accent: '#4d8971', pattern: 'diagonal', note: '練習技能' },
  13: { symbol: 'TRIP', toneA: '#e8f0ff', toneB: '#cbddff', accent: '#5878af', pattern: 'orb', note: '一個人旅行' },
  14: { symbol: 'CREATE', toneA: '#f7e8ff', toneB: '#e5ccff', accent: '#8b63ad', pattern: 'dots', note: '嘗試創作' },
  15: { symbol: 'BOUNDARY', toneA: '#fff0e2', toneB: '#ffd8ba', accent: '#b77745', pattern: 'zigzag', note: '學會說不' },
  16: { symbol: 'FAMILY', toneA: '#ffe9e0', toneB: '#ffd0c2', accent: '#be6d5b', pattern: 'ring', note: '陪家人吃飯' },
  17: { symbol: 'LOVE', toneA: '#ffe5f1', toneB: '#ffcde3', accent: '#b55f86', pattern: 'orb', note: '進入感情' },
  18: { symbol: 'CARE', toneA: '#f3e9df', toneB: '#e4d3c1', accent: '#8a7056', pattern: 'split', note: '照顧家人' },
  19: { symbol: 'REUNION', toneA: '#e6f8ff', toneB: '#c8ecfa', accent: '#4f8aa3', pattern: 'diagonal', note: '舊友重逢' },
  20: { symbol: 'SILENCE', toneA: '#ece8ff', toneB: '#d7d0f8', accent: '#6d67a7', pattern: 'dots', note: '把心事藏起來' },
}

const INTRO_TEXT = `弟弟二十五歲生日那天，沒有辦派對，也沒有特別許願。只是回到家時，桌上多了一個沒署名的木盒。盒子裡放著一副舊卡牌，最上面壓著一張字條：\n\n「你將看見每一種選擇的未來，但你仍只能活一次。」\n\n每到生日，他都會抽出三張牌。每一張牌，都是一條人生岔路。`

const CARD_POOL = [
  { id: 1, title: '升職機會', category: 'work', effects: { money: 3, time: -2, health: -1 }, text: '你接下更重要的職位，薪水提高，但生活逐漸被工作吞沒。', tags: ['highReward'] },
  { id: 2, title: '穩定就好', category: 'work', effects: { health: 1, time: 1, money: 1 }, text: '你拒絕高壓責任，保留現有生活節奏。' },
  { id: 3, title: '兼職接案', category: 'work', effects: { money: 2, time: -2, health: -1 }, text: '你利用下班後的時間多賺一點，但休息變少了。' },
  { id: 4, title: '轉職重來', category: 'work', effects: { time: -1, money: -2, material: -1 }, text: '你離開熟悉的環境，重新選擇自己的方向。', extra: { growthBoost: 1 } },
  { id: 5, title: '海外工作邀約', category: 'work', effects: { money: 3, material: 1, time: -1, health: -1 }, text: '你得到一份令人心動的機會，但代價是離開原本的生活圈。', tags: ['highReward'] },
  { id: 6, title: '開始健身', category: 'life', effects: { health: 2, time: -1, money: -1 }, text: '你終於願意為自己保留固定的運動時間。' },
  { id: 7, title: '報復性消費', category: 'life', effects: { material: 2, money: -2 }, text: '你買了想要很久的東西，短暫地獲得快樂。' },
  { id: 8, title: '自己下廚', category: 'life', effects: { health: 1, money: 1, time: -1 }, text: '你開始慢慢照顧自己的飲食與生活。' },
  { id: 9, title: '搬到更好的地方', category: 'life', effects: { material: 3, money: -2 }, text: '通勤更舒服、環境更整潔，生活品質提升。' },
  { id: 10, title: '熬夜追劇放空', category: 'life', effects: { time: -2, health: -1 }, text: '你告訴自己只是休息一下，結果時間悄悄流走。', extra: { lifestyleRisk: 1 } },
  { id: 11, title: '報名進修課程', category: 'growth', effects: { time: -2, money: -1 }, text: '你花時間和金錢投資自己，希望未來能多一條路。', extra: { highRewardBoost: 2 } },
  { id: 12, title: '練習一項技能', category: 'growth', effects: { time: -1, health: 1 }, text: '你沒有立刻看到成果，但某些能力正在累積。', extra: { delayedSkillBonus: 3 } },
  { id: 13, title: '一個人旅行', category: 'growth', effects: { health: 1, time: -1, money: -1, material: 1 }, text: '你離開熟悉的日常，重新整理自己。' },
  { id: 14, title: '嘗試創作', category: 'growth', effects: { time: -1, money: -1, health: 1 }, text: '你把腦中的想法做成作品，雖然不一定有人看見。', extra: { specialEndingBoost: 1 } },
  { id: 15, title: '學會說不', category: 'growth', effects: { time: 2, health: 1, material: -1 }, text: '你不再凡事迎合別人，生活終於留下一點空位。' },
  { id: 16, title: '陪家人吃頓飯', category: 'relation', effects: { health: 1, time: -1 }, text: '你推掉了一些事，只為了好好坐下來聊聊天。', extra: { relationShield: 1 } },
  { id: 17, title: '進入一段感情', category: 'relation', effects: { health: 1, material: 1, time: -1, money: -1 }, text: '生活多了期待，也多了要分配的心力。' },
  { id: 18, title: '照顧家人', category: 'relation', effects: { time: -2, money: -1, health: -1 }, text: '你必須暫時把自己的事放到後面。', extra: { relationFocus: 1 } },
  { id: 19, title: '舊友重逢', category: 'relation', effects: { health: 1, time: -1, material: 1 }, text: '有些人消失很久，但再次見面時，仍像接住了某段自己。' },
  { id: 20, title: '把心事藏起來', category: 'relation', effects: { time: 1, health: -2 }, text: '你選擇自己扛下去，表面上什麼都沒變。', extra: { collapseRisk: 1 } },
]

const ENDINGS = [
  { id: 'burnout', title: '燃燒殆盡', text: '你曾以為再撐一下就會好，再努力一點就能換來以後。可人生不是永遠能用硬撐來通關，有些代價，是身體替你記住的。', check: ({ stats }) => stats.money >= 8 && (stats.health <= 2 || stats.time <= 2) },
  { id: 'tired_success', title: '體面而疲憊', text: '你把人生過得很像成功的樣子。房子更好、收入更高、生活更體面，只是那些曾經想好好感受的日子，最後都被留在待辦清單裡。', check: ({ stats }) => stats.money >= 9 && stats.material >= 8 && stats.health <= 5 && stats.time <= 5 },
  { id: 'free_light', title: '清貧但自由', text: '你沒有活成世俗眼中的贏家，卻終於把日子過成了自己能呼吸的模樣。你擁有的不算多，但你真正活在自己的時間裡。', check: ({ stats }) => stats.health >= 8 && stats.time >= 8 && stats.money <= 5 && stats.material <= 6 },
  { id: 'late_understanding', title: '遲來的理解', text: '你走了很多彎路，也不是沒有失去過。但最後你明白了，所謂成熟，不是什麼都得到，而是知道哪些東西值得留下。', check: ({ stats, relationChoices, growthChoices, specialEndingScore }) => relationChoices + growthChoices >= 7 && specialEndingScore >= 2 && isBalanced(stats, 3) },
  { id: 'steady_life', title: '平凡而完整', text: '你不是最耀眼的人，也沒有最戲劇化的人生。可是在多年後回頭看，你一步一步地，把生活過成了一個穩穩站立的人。', check: ({ stats }) => isBalanced(stats, 2) && minStat(stats) >= 5 },
]

function clampStat(value) {
  return Math.max(MIN_STAT, Math.min(MAX_STAT, value))
}

function applyEffects(stats, effects) {
  const nextStats = { ...stats }
  Object.entries(effects).forEach(([key, value]) => {
    nextStats[key] = clampStat(nextStats[key] + value)
  })
  return nextStats
}

function minStat(stats) {
  return Math.min(stats.health, stats.money, stats.time, stats.material)
}

function maxStat(stats) {
  return Math.max(stats.health, stats.money, stats.time, stats.material)
}

function isBalanced(stats, maxGap) {
  return maxStat(stats) - minStat(stats) <= maxGap
}

function weightedPick(cards, gameState) {
  const weighted = cards.map((card) => {
    let weight = 1
    if (gameState.growthBoostYears > 0 && card.category === 'growth') weight += 1.2
    if (gameState.highRewardBoostYears > 0 && card.tags?.includes('highReward')) weight += 1
    if (gameState.lifestyleRiskYears > 0 && card.category === 'life') weight += 0.5
    return { card, weight }
  })
  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0)
  let random = Math.random() * totalWeight
  for (const item of weighted) {
    random -= item.weight
    if (random <= 0) return item.card
  }
  return weighted[weighted.length - 1].card
}

function drawChoices(gameState) {
  const pool = [...CARD_POOL]
  const choices = []
  while (choices.length < 3 && pool.length > 0) {
    const picked = weightedPick(pool, gameState)
    choices.push(picked)
    const removeIndex = pool.findIndex((item) => item.id === picked.id)
    pool.splice(removeIndex, 1)
  }
  return choices
}

function createInitialGame() {
  const baseState = {
    age: START_AGE,
    yearIndex: 0,
    stats: { ...START_STATS },
    healthDeclineStreak: 0,
    growthBoostYears: 0,
    highRewardBoostYears: 0,
    lifestyleRiskYears: 0,
    relationShield: 0,
    collapseRisk: 0,
    relationChoices: 0,
    growthChoices: 0,
    specialEndingScore: 0,
    delayedBonuses: [],
    log: [],
  }
  return { phase: 'intro', gameState: baseState, choices: drawChoices(baseState), ending: null }
}

function triggerEvents(gameState) {
  const events = []
  let nextState = { ...gameState, stats: { ...gameState.stats } }
  const eventPool = [
    { id: 'checkup', chance: 1, condition: (s) => s.stats.health < 4, text: '🩺【體檢報告】你第一次意識到，年輕不是免死金牌。', effects: { health: -2 } },
    { id: 'urgent_expense', chance: 1, condition: (s) => s.stats.money < 4, text: '💸【緊急支出】生活總會在你最沒準備的時候開口要錢。', effects: { money: -3, material: -1 } },
    { id: 'missed_meeting', chance: 1, condition: (s) => s.stats.time < 4, text: '📭【錯過的約定】你忙到連一句「改天見」都沒能補上。', effects: { health: -1, time: -1 } },
    { id: 'low_mood', chance: 1, condition: (s) => s.healthDeclineStreak >= 2, text: '🌧️【情緒低潮】你感到被掏空，連喘口氣都變得困難。', effects: { health: -2, time: -1 } },
    { id: 'bonus', chance: 0.25, condition: (s) => s.stats.money > 8, text: '🎉【意外獎金】這次努力剛好被看見，帳戶多了一筆驚喜。', effects: { money: 2, material: 1 } },
    { id: 'hobby_opportunity', chance: 0.45, condition: (s) => s.specialEndingScore > 0 || s.delayedBonuses.length > 0, text: '✨【興趣帶來機會】你做過的那些事，終於回頭推了你一把。', effects: { money: 2, health: 1 } },
    { id: 'family_duty', chance: gameState.age >= 30 ? 0.45 : 0.2, condition: () => true, text: '👨‍👩‍👧【家庭責任來臨】人生不是只屬於自己，這件事你終於懂了。', effects: { time: -2, money: -1 } },
    { id: 'breather', chance: 0.75, condition: (s) => s.stats.health > 8 && s.stats.time > 8, text: '🍃【久違的喘息】原來生活平衡的時候，連呼吸都比較安靜。', effects: { health: 1, time: 1 } },
    { id: 'collapse', chance: 0.65, condition: (s) => s.collapseRisk > 0 && s.stats.health <= 3, text: '⚠️【崩潰邊緣】你壓太久了，某天突然就失去了平衡。', effects: { health: -2, time: -1 } },
  ]

  for (const event of eventPool) {
    if (!event.condition(nextState)) continue
    if (Math.random() > event.chance) continue
    let effects = event.effects
    if (nextState.relationShield > 0 && Object.values(effects).some((v) => v < 0)) {
      nextState.relationShield -= 1
      effects = Object.fromEntries(Object.entries(effects).map(([key, value]) => [key, value < 0 ? value + 1 : value]))
      events.push('🫶【家人的支持】你被接住了一次，負面衝擊稍微減輕。')
    }
    nextState.stats = applyEffects(nextState.stats, effects)
    events.push(event.text)
  }
  return { nextState, events }
}

function resolveEnding(gameState) {
  for (const ending of ENDINGS) {
    if (ending.check(gameState)) return ending
  }
  return ENDINGS.find((ending) => ending.id === 'steady_life')
}

function formatEffects(effects) {
  return Object.entries(effects).map(([key, value]) => `${STAT_LABELS[key]} ${value > 0 ? '+' : ''}${value}`).join('、')
}

function CardIllustration({ card }) {
  const art = CARD_ART[card.id]
  if (!art) return null
  const gradientId = `card-gradient-${card.id}`
  const patternColor = `${art.accent}33`
  return (
    <div className="choice-illustration" aria-hidden="true">
      <svg
        className="choice-illustration-svg"
        viewBox="0 0 320 120"
        role="presentation"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={art.toneA} />
            <stop offset="100%" stopColor={art.toneB} />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="320" height="120" rx="14" fill={`url(#${gradientId})`} />
        {art.pattern === 'bars' && (
          <>
            <rect x="22" y="22" width="170" height="14" rx="7" fill={patternColor} />
            <rect x="22" y="45" width="128" height="14" rx="7" fill={patternColor} />
            <rect x="22" y="68" width="92" height="14" rx="7" fill={patternColor} />
          </>
        )}
        {art.pattern === 'ring' && (
          <>
            <circle cx="82" cy="58" r="34" fill={patternColor} />
            <circle cx="82" cy="58" r="20" fill={art.toneA} />
            <circle cx="230" cy="44" r="20" fill={patternColor} />
          </>
        )}
        {art.pattern === 'diagonal' && (
          <>
            <path d="M-10 96L86 0H136L40 96H-10Z" fill={patternColor} />
            <path d="M64 120L178 0H228L114 120H64Z" fill={patternColor} />
          </>
        )}
        {art.pattern === 'split' && (
          <>
            <rect x="18" y="18" width="116" height="84" rx="12" fill={patternColor} />
            <rect x="148" y="18" width="154" height="40" rx="12" fill={patternColor} />
            <rect x="148" y="62" width="154" height="40" rx="12" fill={patternColor} />
          </>
        )}
        {art.pattern === 'orb' && (
          <>
            <circle cx="74" cy="52" r="30" fill={patternColor} />
            <circle cx="114" cy="72" r="20" fill={patternColor} />
            <circle cx="240" cy="50" r="26" fill={patternColor} />
          </>
        )}
        {art.pattern === 'zigzag' && (
          <path
            d="M14 84L54 40L94 84L134 40L174 84L214 40L254 84L294 40V102H14V84Z"
            fill={patternColor}
          />
        )}
        {art.pattern === 'dots' && (
          <>
            <circle cx="56" cy="38" r="10" fill={patternColor} />
            <circle cx="88" cy="66" r="14" fill={patternColor} />
            <circle cx="126" cy="42" r="8" fill={patternColor} />
            <circle cx="236" cy="34" r="12" fill={patternColor} />
            <circle cx="268" cy="68" r="16" fill={patternColor} />
          </>
        )}
        <rect x="16" y="90" width="288" height="20" rx="10" fill="#ffffff9f" />
        <text x="24" y="104" fill={art.accent} className="choice-illustration-text">
          {art.note}
        </text>
        <text x="304" y="56" textAnchor="end" fill={art.accent} className="choice-illustration-symbol">
          {art.symbol}
        </text>
      </svg>
    </div>
  )
}

function App() {
  const [appState, setAppState] = useState(createInitialGame)
  const { phase, gameState, choices, ending } = appState
  const yearsLeft = TOTAL_YEARS - gameState.yearIndex
  const progressPercent = Math.round((gameState.yearIndex / TOTAL_YEARS) * 100)

  const timelineText = useMemo(() => {
    if (phase === 'ended') return `最終年齡：${gameState.age}`
    return `第 ${gameState.yearIndex + 1} 回合 / ${TOTAL_YEARS}（${gameState.age} 歲）`
  }, [phase, gameState.age, gameState.yearIndex])

  const startGame = () => setAppState((prev) => ({ ...prev, phase: 'playing' }))
  const restartGame = () => setAppState(createInitialGame())

  const handlePick = (card) => {
    const beforeHealth = gameState.stats.health
    let nextState = {
      ...gameState,
      stats: applyEffects(gameState.stats, card.effects),
      age: gameState.age + 1,
      yearIndex: gameState.yearIndex + 1,
      growthBoostYears: Math.max(0, gameState.growthBoostYears - 1),
      highRewardBoostYears: Math.max(0, gameState.highRewardBoostYears - 1),
      lifestyleRiskYears: Math.max(0, gameState.lifestyleRiskYears - 1),
      log: [`【${gameState.age} 歲】你選了「${card.title}」：${card.text}`, `數值變化：${formatEffects(card.effects)}`, ...gameState.log],
    }

    if (card.category === 'relation') nextState.relationChoices += 1
    if (card.category === 'growth') nextState.growthChoices += 1
    if (card.extra?.growthBoost) nextState.growthBoostYears += 1
    if (card.extra?.highRewardBoost) nextState.highRewardBoostYears += card.extra.highRewardBoost
    if (card.extra?.lifestyleRisk) nextState.lifestyleRiskYears += 1
    if (card.extra?.relationShield) nextState.relationShield += 1
    if (card.extra?.collapseRisk) nextState.collapseRisk += 1
    if (card.extra?.specialEndingBoost) nextState.specialEndingScore += card.extra.specialEndingBoost
    if (card.extra?.relationFocus) nextState.specialEndingScore += 1

    if (card.extra?.delayedSkillBonus) {
      nextState.delayedBonuses = [...nextState.delayedBonuses, { triggerAtAge: gameState.age + card.extra.delayedSkillBonus, type: Math.random() < 0.5 ? 'money' : 'material' }]
    }

    const resolvedBonuses = []
    nextState.delayedBonuses = nextState.delayedBonuses.filter((bonus) => {
      if (bonus.triggerAtAge !== nextState.age) return true
      const bonusEffects = bonus.type === 'money' ? { money: 2 } : { material: 1 }
      nextState.stats = applyEffects(nextState.stats, bonusEffects)
      resolvedBonuses.push(`🌟【技能累積回報】你過去累積的能力開始變現（${formatEffects(bonusEffects)}）。`)
      return false
    })

    const afterHealth = nextState.stats.health
    nextState.healthDeclineStreak = afterHealth < beforeHealth ? gameState.healthDeclineStreak + 1 : 0

    const shouldCheckEvent = nextState.yearIndex % 3 === 0 || minStat(nextState.stats) <= 4
    if (shouldCheckEvent) {
      const { nextState: stateAfterEvents, events } = triggerEvents(nextState)
      nextState = stateAfterEvents
      if (events.length > 0) {
        nextState.log = [...events, ...resolvedBonuses, ...nextState.log]
      } else if (resolvedBonuses.length > 0) {
        nextState.log = [...resolvedBonuses, ...nextState.log]
      }
    } else if (resolvedBonuses.length > 0) {
      nextState.log = [...resolvedBonuses, ...nextState.log]
    }

    if (nextState.yearIndex >= TOTAL_YEARS) {
      setAppState({ phase: 'ended', gameState: nextState, choices: [], ending: resolveEnding(nextState) })
      return
    }

    setAppState({ phase: 'playing', gameState: nextState, choices: drawChoices(nextState), ending: null })
  }

  return (
    <main className="game-page">
      <header className="game-header">
        <p className="tag">🃏 卡牌選擇式敘事 RPG／人生模擬</p>
        <h1>《岔路之牌》</h1>
        <p className="subtitle">看得見未來的人，未必能活成最好的樣子</p>
      </header>

      <section className="panel status-panel">
        <div className="timeline-row">
          <p>{timelineText}</p>
          <p>{phase === 'ended' ? '遊戲完成' : `剩餘 ${yearsLeft} 年`}</p>
        </div>
        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="stats-grid">
          {Object.entries(gameState.stats).map(([key, value]) => (
            <article key={key} className="stat-card">
              <p>{STAT_LABELS[key]}</p>
              <strong>{value}</strong>
            </article>
          ))}
        </div>
      </section>

      {phase === 'intro' && (
        <section className="panel">
          <h2>📖 開場</h2>
          <p className="story">{INTRO_TEXT}</p>
          <button type="button" className="action-btn" onClick={startGame}>
            🚀 開始 25 歲到 80 歲的人生
          </button>
        </section>
      )}

      {phase === 'playing' && (
        <section className="panel">
          <h2>🎴 今年的三張岔路牌</h2>
          <div className="cards-grid">
            {choices.map((card) => (
              <article key={card.id} className="choice-card">
                <CardIllustration card={card} />
                <p className="choice-type">{CATEGORY_LABELS[card.category]}</p>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                <p className="effect">{formatEffects(card.effects)}</p>
                <button type="button" className="action-btn" onClick={() => handlePick(card)}>
                  👉 選擇這條路
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {phase === 'ended' && ending && (
        <section className="panel ending-panel">
          <h2>🏁 你的結局：{ending.title}</h2>
          <p className="story">{ending.text}</p>
          <button type="button" className="action-btn" onClick={restartGame}>
            🔄 再玩一輪
          </button>
        </section>
      )}

      <section className="panel">
        <h2>📝 人生紀錄</h2>
        {gameState.log.length === 0 ? (
          <p className="hint">尚未開始選擇，命運還在靜靜等你翻牌。</p>
        ) : (
          <ul className="log-list">
            {gameState.log.slice(0, 8).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
