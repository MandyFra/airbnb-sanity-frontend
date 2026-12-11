import React, { useState, useEffect, useRef } from 'react'
import styles from '../styles/CookieClicker.module.css'

const UPGRADES = [
  {
    id: 'grandma',
    name: 'Grandma',
    description: '+0.1 cookies per second',
    baseCost: 15,
    perSecondIncome: 0.1,
    icon: '👵',
  },
  {
    id: 'farm',
    name: 'Cookie Farm',
    description: '+0.5 cookies per second',
    baseCost: 100,
    perSecondIncome: 0.5,
    icon: '🌾',
  },
  {
    id: 'factory',
    name: 'Cookie Factory',
    description: '+2 cookies per second',
    baseCost: 500,
    perSecondIncome: 2,
    icon: '🏭',
  },
  {
    id: 'oven',
    name: 'Magic Oven',
    description: '+5 cookies per second',
    baseCost: 2000,
    perSecondIncome: 5,
    icon: '🔥',
  },
  {
    id: 'bakery',
    name: 'Bakery',
    description: '+10 cookies per second',
    baseCost: 8000,
    perSecondIncome: 10,
    icon: '🏪',
  },
  {
    id: 'spaceship',
    name: 'Cookie Spaceship',
    description: '+25 cookies per second',
    baseCost: 30000,
    perSecondIncome: 25,
    icon: '🚀',
  },
]

const CookieClicker = () => {
  const [cookies, setCookies] = useState(0)
  const [perClickRate, setPerClickRate] = useState(1)
  const [perSecondRate, setPerSecondRate] = useState(0)
  const [upgrades, setUpgrades] = useState({})
  const [floatingTexts, setFloatingTexts] = useState([])
  const [gameLoaded, setGameLoaded] = useState(false)
  const cookieButtonRef = useRef(null)
  const floatingIdRef = useRef(0)

  // Load game state from localStorage on mount
  useEffect(() => {
    const savedGame = localStorage.getItem('cookieClickerGame')
    if (savedGame) {
      try {
        const gameState = JSON.parse(savedGame)
        setCookies(gameState.cookies || 0)
        setPerClickRate(gameState.perClickRate || 1)
        setPerSecondRate(gameState.perSecondRate || 0)
        setUpgrades(gameState.upgrades || {})
      } catch (e) {
        console.error('Failed to load game state:', e)
      }
    }
    setGameLoaded(true)
  }, [])

  // Save game state to localStorage whenever it changes
  useEffect(() => {
    if (gameLoaded) {
      const gameState = {
        cookies,
        perClickRate,
        perSecondRate,
        upgrades,
      }
      localStorage.setItem('cookieClickerGame', JSON.stringify(gameState))
    }
  }, [cookies, perClickRate, perSecondRate, upgrades, gameLoaded])

  // Per-second income loop
  useEffect(() => {
    if (perSecondRate === 0) return

    const interval = setInterval(() => {
      setCookies((prev) => prev + perSecondRate)
    }, 1000)

    return () => clearInterval(interval)
  }, [perSecondRate])

  const handleCookieClick = (e) => {
    const newCookies = cookies + perClickRate
    setCookies(newCookies)

    // Add floating text animation
    const id = floatingIdRef.current++
    const rect = cookieButtonRef.current?.getBoundingClientRect()
    const x = rect ? rect.left + rect.width / 2 : e.clientX
    const y = rect ? rect.top + rect.height / 2 : e.clientY

    setFloatingTexts((prev) => [
      ...prev,
      {
        id,
        text: `+${perClickRate}`,
        x,
        y,
      },
    ])

    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((ft) => ft.id !== id))
    }, 1000)

    // Add scale animation to button
    if (cookieButtonRef.current) {
      cookieButtonRef.current.classList.remove(styles.clicked)
      // Trigger reflow to restart animation
      void cookieButtonRef.current.offsetWidth
      cookieButtonRef.current.classList.add(styles.clicked)
    }
  }

  const purchaseUpgrade = (upgradeId) => {
    const upgrade = UPGRADES.find((u) => u.id === upgradeId)
    if (!upgrade) return

    const currentCount = upgrades[upgradeId] || 0
    const cost = Math.floor(upgrade.baseCost * Math.pow(1.15, currentCount))

    if (cookies >= cost) {
      setCookies(cookies - cost)
      setUpgrades({
        ...upgrades,
        [upgradeId]: currentCount + 1,
      })
      setPerSecondRate(perSecondRate + upgrade.perSecondIncome)

      // Add purchase feedback
      const id = floatingIdRef.current++
      setFloatingTexts((prev) => [
        ...prev,
        {
          id,
          text: `${upgrade.name} purchased!`,
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
          isPurchase: true,
        },
      ])

      setTimeout(() => {
        setFloatingTexts((prev) => prev.filter((ft) => ft.id !== id))
      }, 1500)
    }
  }

  const resetGame = () => {
    if (window.confirm('Are you sure you want to reset your game? This cannot be undone.')) {
      setCookies(0)
      setPerClickRate(1)
      setPerSecondRate(0)
      setUpgrades({})
      localStorage.removeItem('cookieClickerGame')
    }
  }

  if (!gameLoaded) {
    return <div className={styles.loading}>Loading your bakery...</div>
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>🍪 Cookie Clicker Bakery 🍪</h1>
        <p className={styles.subtitle}>Click to earn cookies, buy upgrades to earn more!</p>
      </header>

      <main className={styles.main}>
        {/* Left Panel - Game Area */}
        <section className={styles.gameArea}>
          <div className={styles.scoreBoard}>
            <div className={styles.scoreItem}>
              <span className={styles.scoreLabel}>Total Cookies</span>
              <span className={styles.scoreValue} role="status" aria-live="polite">
                {Math.floor(cookies).toLocaleString()}
              </span>
            </div>
            <div className={styles.scoreItem}>
              <span className={styles.scoreLabel}>Per Click</span>
              <span className={styles.scoreValue}>{perClickRate}</span>
            </div>
            <div className={styles.scoreItem}>
              <span className={styles.scoreLabel}>Per Second</span>
              <span className={styles.scoreValue}>{perSecondRate.toFixed(1)}</span>
            </div>
          </div>

          <div className={styles.cookieContainer}>
            <button
              ref={cookieButtonRef}
              className={styles.cookieButton}
              onClick={handleCookieClick}
              aria-label="Click to earn cookies"
              title="Click to earn cookies"
            >
              🍪
            </button>
          </div>

          <div className={styles.floatingTexts}>
            {floatingTexts.map((ft) => (
              <div
                key={ft.id}
                className={`${styles.floatingText} ${ft.isPurchase ? styles.purchaseText : ''}`}
                style={{
                  left: `${ft.x}px`,
                  top: `${ft.y}px`,
                }}
              >
                {ft.text}
              </div>
            ))}
          </div>
        </section>

        {/* Right Panel - Shop */}
        <section className={styles.shop}>
          <h2 className={styles.shopTitle}>🏪 Upgrade Shop</h2>
          <div className={styles.upgradesList}>
            {UPGRADES.map((upgrade) => {
              const count = upgrades[upgrade.id] || 0
              const cost = Math.floor(upgrade.baseCost * Math.pow(1.15, count))
              const canAfford = cookies >= cost

              return (
                <div
                  key={upgrade.id}
                  className={`${styles.upgradeCard} ${canAfford ? styles.affordable : styles.unaffordable}`}
                >
                  <div className={styles.upgradeIcon}>{upgrade.icon}</div>
                  <div className={styles.upgradeInfo}>
                    <h3 className={styles.upgradeName}>{upgrade.name}</h3>
                    <p className={styles.upgradeDesc}>{upgrade.description}</p>
                    <p className={styles.upgradeCount}>Owned: {count}</p>
                  </div>
                  <button
                    className={`${styles.buyButton} ${canAfford ? '' : styles.disabled}`}
                    onClick={() => purchaseUpgrade(upgrade.id)}
                    disabled={!canAfford}
                    aria-label={`Buy ${upgrade.name} for ${cost} cookies`}
                  >
                    <span className={styles.cost}>{cost}</span>
                    <span className={styles.cookieIcon}>🍪</span>
                  </button>
                </div>
              )
            })}
          </div>

          <button className={styles.resetButton} onClick={resetGame} aria-label="Reset game">
            Reset Game
          </button>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>Made with ❤️ by Santa's Workshop</p>
      </footer>
    </div>
  )
}

export default CookieClicker
