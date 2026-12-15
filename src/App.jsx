import { useState, useRef, useEffect } from 'react'
import './App.css'

const ITEMS_PER_PAGE = 10

function App() {
  const [phase, setPhase] = useState('initial') // 'initial' | 'waiting' | 'ready'
  const [reaction, setReaction] = useState('none') // 'none' | 'tooSoon' | 'success'
  const [attempts, setAttempts] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const startTimeRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  function handleClick() {
    if (phase === 'initial') {
      setPhase('waiting')
      setReaction('none')
      timerRef.current = setTimeout(() => {
        setPhase('ready')
        startTimeRef.current = performance.now()
      }, Math.random() * 2000 + 1000)
    } else if (phase === 'waiting') {
      clearTimeout(timerRef.current)
      setPhase('initial')
      setReaction('tooSoon')
    } else if (phase === 'ready') {
      const reactionTime = performance.now() - startTimeRef.current
      setAttempts((prev) => [...prev, reactionTime])
      setCurrentPage(1)
      setPhase('initial')
      setReaction('success')
    }
  }

  const lastTime = attempts.length > 0 ? attempts[attempts.length - 1] : null
  const bestTime = attempts.length > 0 ? Math.min(...attempts) : null
  const averageTime =
    attempts.length > 0
      ? attempts.reduce((sum, time) => sum + time, 0) / attempts.length
      : null

  // Подготовка списка попыток от новых к старым с сохранением порядкового номера
  const reversedAttempts = attempts
    .map((time, index) => ({ number: index + 1, time }))
    .reverse()

  const totalPages = Math.max(1, Math.ceil(reversedAttempts.length / ITEMS_PER_PAGE))
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const currentAttempts = reversedAttempts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  )

  return (
    <main className="app-container">
      <header className="game-header">
        <h1>Тест на скорость реакции</h1>
        <p>
          Нажмите на область ниже, дождитесь <strong>зелёного цвета</strong> и
          кликните как можно быстрее.
        </p>
      </header>

      <div className="stats-bar">
        <div className="stat-badge">
          <div className="stat-label">Последнее:</div>
          <div className="stat-value">
            {lastTime !== null ? `${lastTime.toFixed(2)} мс` : '—'}
          </div>
        </div>

        <div className="stat-badge stat-badge--avg">
          <div className="stat-label">Среднее ({attempts.length}):</div>
          <div className="stat-value">
            {averageTime !== null ? `${averageTime.toFixed(2)} мс` : '—'}
          </div>
        </div>

        <div className="stat-badge stat-badge--best">
          <div className="stat-label">Лучшее:</div>
          <div className="stat-value">
            {bestTime !== null ? `${bestTime.toFixed(2)} мс` : '—'}
          </div>
        </div>
      </div>

      <button
        type="button"
        id="game"
        className={`game-zone phase-${phase} ${reaction === 'tooSoon' ? 'is-error' : ''}`}
        onClick={handleClick}
      >
        {phase === 'initial' && (
          <div className="message">
            <div className="message-title">
              {reaction === 'tooSoon'
                ? 'Слишком рано!'
                : reaction === 'success'
                  ? 'Отлично!'
                  : 'Нажмите, чтобы начать'}
            </div>
            <div className="message-sub">
              {reaction === 'tooSoon'
                ? 'Дождитесь зелёного сигнала. Кликните, чтобы попробовать снова.'
                : reaction === 'success'
                  ? 'Кликните для следующей попытки.'
                  : 'Приготовьтесь к старту'}
            </div>
          </div>
        )}

        {phase === 'waiting' && (
          <div className="message">
            <div className="message-title">Ждите зелёный...</div>
            <div className="message-sub">Не нажимайте раньше времени</div>
          </div>
        )}

        {phase === 'ready' && (
          <div className="message">
            <div className="message-title">ЖМИТЕ!</div>
          </div>
        )}
      </button>

      {attempts.length > 0 && (
        <section className="history-section">
          <div className="history-header">
            <h2>История попыток</h2>

            <div className="pagination">
              <button
                type="button"
                className="page-btn"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                aria-label="Предыдущая страница"
              >
                ←
              </button>
              <span className="page-info">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                className="page-btn"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                aria-label="Следующая страница"
              >
                →
              </button>
            </div>
          </div>

          <ul className="attempts-list">
            {currentAttempts.map((item) => {
              const isBest = item.time === bestTime
              return (
                <li
                  key={item.number}
                  className={`attempt-item ${isBest ? 'attempt-item--best' : ''}`}
                >
                  <span className="attempt-number">Попытка #{item.number}</span>
                  <div className="attempt-right">
                    {isBest && <span className="best-tag">Рекорд</span>}
                    <span className="attempt-time">
                      {item.time.toFixed(2)} мс
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </main>
  )
}

export default App