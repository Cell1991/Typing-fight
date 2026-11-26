import { ref } from 'vue'
import type { HeroId } from '../components/FighterCharacter.vue'

export interface OnlineCallbacks {
  onMatchStart: (words: string[], maxHp: number) => void
  onOpponentHit: (payload: {
    dmg: number
    isHeavy: boolean
    isFever: boolean
    oppWpm: number
    myHp: number
    oppHp: number
  }) => void
  onMatchOver: (payload: {
    won: boolean
    myHp: number
    oppHp: number
    oppWpm: number
  }) => void
}

export function useOnlineMatch(callbacks: OnlineCallbacks) {
  const isOnlineMode = ref(false)
  const wsConnected = ref(false)
  const wsError = ref('')
  const roomCode = ref('')
  const mySlot = ref<1 | 2>(1)
  const onlinePhase = ref<'idle' | 'lobby' | 'playing' | 'finished'>('idle')

  const myHp = ref(1500)
  const oppHp = ref(1500)
  const maxHp = ref(1500)
  const oppHeroId = ref<HeroId>('ronin')
  const oppConnected = ref(false)
  const oppWpm = ref(0)
  const matchWon = ref<boolean | null>(null)

  let socket: WebSocket | null = null
  let pendingAction: (() => void) | null = null

  function getWsUrl(): string {
    const custom = import.meta.env.VITE_WS_URL as string | undefined
    if (custom) return custom
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.hostname || 'localhost'
    return `${proto}//${host}:5101`
  }

  function ensureSocket(onOpen?: () => void) {
    if (socket && socket.readyState === WebSocket.OPEN) {
      onOpen?.()
      return
    }
    if (onOpen) pendingAction = onOpen
    if (socket && socket.readyState === WebSocket.CONNECTING) return

    wsError.value = ''
    try {
      const ws = new WebSocket(getWsUrl())
      socket = ws

      ws.onopen = () => {
        wsConnected.value = true
        wsError.value = ''
        const act = pendingAction
        pendingAction = null
        act?.()
      }

      ws.onclose = () => {
        wsConnected.value = false
        if (socket === ws) socket = null
      }

      ws.onerror = () => {
        wsConnected.value = false
        wsError.value = 'Cannot reach game server (port 5101)'
      }

      ws.onmessage = (ev) => {
        let msg: Record<string, unknown>
        try {
          msg = JSON.parse(String(ev.data)) as Record<string, unknown>
        } catch {
          return
        }

        if (msg.t === 'error') {
          wsError.value = String(msg.message || 'Connection error')
          return
        }

        if (msg.t === 'room_state') {
          roomCode.value = String(msg.code || '')
          mySlot.value = msg.mySlot === 2 ? 2 : 1
          maxHp.value = Number(msg.maxHp) || 1500
          const me = mySlot.value === 1 ? (msg.p1 as Record<string, unknown> | null) : (msg.p2 as Record<string, unknown> | null)
          const opp = mySlot.value === 1 ? (msg.p2 as Record<string, unknown> | null) : (msg.p1 as Record<string, unknown> | null)
          if (me) myHp.value = Number(me.hp) || maxHp.value
          if (opp) {
            oppConnected.value = true
            oppHeroId.value = (opp.heroId as HeroId) || 'ronin'
            oppHp.value = Number(opp.hp) || maxHp.value
            oppWpm.value = Number(opp.wpm) || 0
          } else {
            oppConnected.value = false
            oppHp.value = maxHp.value
            oppWpm.value = 0
          }
          if (msg.status === 'lobby') {
            onlinePhase.value = 'lobby'
            matchWon.value = null
          }
          return
        }

        if (msg.t === 'opp_hero') {
          oppHeroId.value = (msg.heroId as HeroId) || 'ronin'
          return
        }

        if (msg.t === 'opp_left') {
          oppConnected.value = false
          onlinePhase.value = 'lobby'
          matchWon.value = null
          wsError.value = 'Opponent left the room'
          return
        }

        if (msg.t === 'match_start') {
          const hp = Number(msg.maxHp) || 1500
          maxHp.value = hp
          myHp.value = hp
          oppHp.value = hp
          oppWpm.value = 0
          matchWon.value = null
          const slot = msg.mySlot === 2 ? 2 : 1
          mySlot.value = slot
          oppHeroId.value = ((slot === 1 ? msg.p2Hero : msg.p1Hero) as HeroId) || 'ronin'
          onlinePhase.value = 'playing'
          wsError.value = ''
          callbacks.onMatchStart((msg.words as string[]) || [], hp)
          return
        }

        if (msg.t === 'opp_hit') {
          myHp.value = Number(msg.myHp) ?? myHp.value
          oppHp.value = Number(msg.oppHp) ?? oppHp.value
          oppWpm.value = Number(msg.w) || oppWpm.value
          callbacks.onOpponentHit({
            dmg: Number(msg.d) || 0,
            isHeavy: Boolean(msg.h),
            isFever: Boolean(msg.f),
            oppWpm: oppWpm.value,
            myHp: myHp.value,
            oppHp: oppHp.value,
          })
          return
        }

        if (msg.t === 'match_over') {
          const won = Number(msg.winnerSlot) === mySlot.value
          matchWon.value = won
          myHp.value = Number(msg.myHp) ?? myHp.value
          oppHp.value = Number(msg.oppHp) ?? oppHp.value
          oppWpm.value = Number(msg.oppWpm) || oppWpm.value
          onlinePhase.value = 'finished'
          callbacks.onMatchOver({
            won,
            myHp: myHp.value,
            oppHp: oppHp.value,
            oppWpm: oppWpm.value,
          })
        }
      }
    } catch {
      wsError.value = 'WebSocket initialization failed'
    }
  }

  function sendJson(payload: Record<string, unknown>) {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(payload))
    }
  }

  function createRoom(heroId: HeroId) {
    ensureSocket(() => {
      sendJson({ t: 'create', heroId })
    })
  }

  function joinRoom(code: string, heroId: HeroId) {
    const clean = code.trim().toUpperCase()
    if (clean.length < 4) {
      wsError.value = 'Enter 4-character room code'
      return
    }
    ensureSocket(() => {
      sendJson({ t: 'join', code: clean, heroId })
    })
  }

  function syncHero(heroId: HeroId) {
    if (isOnlineMode.value && roomCode.value) {
      sendJson({ t: 'hero', heroId })
    }
  }

  function startMatch() {
    sendJson({ t: 'start' })
  }

  function sendHit(dmg: number, isHeavy: boolean, isFever: boolean, wpm: number, combo: number) {
    if (!isOnlineMode.value || onlinePhase.value !== 'playing') return
    // Optimistic local HP update for 0ms perceived latency
    oppHp.value = Math.max(0, oppHp.value - dmg)
    sendJson({ t: 'hit', d: dmg, h: isHeavy, f: isFever, w: wpm, c: combo })
  }

  function leaveRoom() {
    if (socket && socket.readyState === WebSocket.OPEN) {
      sendJson({ t: 'leave' })
    }
    roomCode.value = ''
    oppConnected.value = false
    onlinePhase.value = 'idle'
    matchWon.value = null
    wsError.value = ''
  }

  function disconnect() {
    leaveRoom()
    if (socket) {
      socket.close()
      socket = null
    }
    wsConnected.value = false
  }

  return {
    isOnlineMode,
    wsConnected,
    wsError,
    roomCode,
    mySlot,
    onlinePhase,
    myHp,
    oppHp,
    maxHp,
    oppHeroId,
    oppConnected,
    oppWpm,
    matchWon,
    createRoom,
    joinRoom,
    syncHero,
    startMatch,
    sendHit,
    leaveRoom,
    disconnect,
  }
}
