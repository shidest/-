(function() {
        "use strict"

        const state = {
            secretNumber: null,
            attempts: 0,
            isGameActive: false,
            playerName: 'Игрок',
        }

        const playerNameInput = document.getElementById('playerName')
        const guessInput = document.getElementById('guessInput')
        const guessBtn = document.getElementById('guessBtn')
        const newGameBtn = document.getElementById('newGameBtn')
        const hintBox = document.getElementById('hintBox')
        const attemptCounter = document.getElementById('attemptCounter')
        const recordsBody = document.getElementById('recordsBody')
        const clearRecordsBtn = document.getElementById('clearRecordsBtn')

        const STORAGE_KEY = 'guessNumberRecords'
        const MAX_RECORDS = 10

        function loadRecords() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY)
                if (!raw) return []
                const parsed = JSON.parse(raw)
                if (Array.isArray(parsed)) return parsed
                return []
            } catch (_) { return [] }
        }

        function saveRecords(records) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
        }

        function sortAndTrimRecords(records) {
            const sorted = [...records].sort((a, b) => a.attempts - b.attempts)
            return sorted.slice(0, MAX_RECORDS)
        }

        function renderRecords() {
            const records = loadRecords()
            const sorted = sortAndTrimRecords(records)

            if (sorted.length === 0) {
                recordsBody.innerHTML = `<tr><td colspan="3" class="empty-records">🏁 Пока нет рекордов. Сыграйте!</td></tr>`
                return
            }

            let html = ''
            sorted.forEach((record, index) => {
                const rank = index + 1
                const name = record.name || 'Аноним'
                const attempts = record.attempts
                const rankClass = rank === 1 ? 'highlight' : ''
                html += `
                    <tr>
                        <td class="rank ${rankClass}">${rank}</td>
                        <td>${escapeHtml(name)}</td>
                        <td><strong>${attempts}</strong> ${attempts === 1 ? 'попытка' : 'попыток'}</td>
                    </tr>
                `
            })
            recordsBody.innerHTML = html
        }

        function escapeHtml(text) {
            const div = document.createElement('div')
            div.textContent = text
            return div.innerHTML
        }

        function updateAttemptDisplay() {
            attemptCounter.textContent = state.attempts
        }

        function setHint(message, isSuccess = false, isError = false) {
            hintBox.innerHTML = `<span>💬</span> ${message}`
            hintBox.style.borderLeftColor = isSuccess ? '#16a34a' : isError ? '#b91c1c' : '#2563eb'
        }

        function generateSecret() {
            return Math.floor(Math.random() * 100) + 1
        }

        function startNewGame() {
            state.secretNumber = generateSecret()
            state.attempts = 0
            state.isGameActive = true
            updateAttemptDisplay()
            guessInput.value = ''
            guessInput.disabled = false
            guessBtn.disabled = false
            guessInput.focus()
            setHint(`🎯 Новое число загадано (1–100). Удачи!`)
            state.playerName = playerNameInput.value.trim() || 'Игрок'
        }

        function finishGameWithWin() {
            state.isGameActive = false
            guessInput.disabled = true
            guessBtn.disabled = true

            const name = state.playerName || 'Аноним'
            const attemptsUsed = state.attempts

            const records = loadRecords()
            records.push({ name: name, attempts: attemptsUsed })
            const sorted = sortAndTrimRecords(records)
            saveRecords(sorted)
            renderRecords()

            setHint(`🎉 Поздравляем, ${escapeHtml(name)}! Вы угадали за ${attemptsUsed} попыток.`, true)
        }

        function handleGuess() {
            if (!state.isGameActive) {
                setHint('⏳ Начните новую игру (кнопка "Новая игра")', false, true)
                return
            }

            const rawValue = guessInput.value.trim()
            if (rawValue === '') {
                setHint('📝 Введите число от 1 до 100', false, true)
                return
            }

            const guess = Number(rawValue)
            if (!Number.isInteger(guess) || guess < 1 || guess > 100) {
                setHint('⚠️ Некорректный ввод. Введите целое число от 1 до 100.', false, true)
                guessInput.value = ''
                return
            }

            state.attempts += 1
            updateAttemptDisplay()

            const secret = state.secretNumber

            if (guess === secret) {
                finishGameWithWin()
                return
            } else if (guess < secret) {
                setHint(`📈 Загаданное число БОЛЬШЕ, чем ${guess}`)
            } else {
                setHint(`📉 Загаданное число МЕНЬШЕ, чем ${guess}`)
            }

            guessInput.value = ''
            guessInput.focus()
        }

        function clearAllRecords() {
            if (confirm('Удалить все рекорды?')) {
                saveRecords([])
                renderRecords()
                setHint('🗑️ Таблица рекордов очищена.')
            }
        }

        function initGame() {
            const savedName = localStorage.getItem('guessPlayerName')
            if (savedName) {
                playerNameInput.value = savedName
                state.playerName = savedName
            }

            playerNameInput.addEventListener('change', function() {
                const val = this.value.trim() || 'Игрок'
                state.playerName = val
                localStorage.setItem('guessPlayerName', val)
            })

            guessBtn.addEventListener('click', handleGuess)

            guessInput.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault()
                    handleGuess()
                }
            })

            newGameBtn.addEventListener('click', function() {
                startNewGame()
            })

            clearRecordsBtn.addEventListener('click', clearAllRecords)

            renderRecords()
            startNewGame()
        }

        initGame()
    })()