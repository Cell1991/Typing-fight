import { WebSocketServer } from 'ws'

const PORT = Number(process.env.PORT || 5101)
const MAX_HP = 1500

const MATCH_WORDS = [
  'about', 'above', 'after', 'again', 'agile', 'alone', 'amber', 'angle', 'apple', 'arena',
  'armor', 'arrow', 'audio', 'avoid', 'blade', 'blaze', 'blink', 'block', 'bloom', 'board',
  'boost', 'bound', 'brave', 'bread', 'break', 'brick', 'brief', 'bring', 'broad', 'build',
  'burst', 'cabin', 'cable', 'calm', 'camera', 'carry', 'catch', 'chain', 'chair', 'chalk',
  'chaos', 'charm', 'chase', 'cheap', 'check', 'chest', 'chief', 'child', 'chill', 'chord',
  'circle', 'claim', 'clash', 'clean', 'clear', 'click', 'climb', 'clock', 'close', 'cloud',
  'coach', 'coast', 'color', 'combo', 'comet', 'craft', 'crash', 'crisp', 'cross', 'crowd',
  'crown', 'crush', 'curve', 'cycle', 'daily', 'dance', 'delta', 'depth', 'draft', 'drain',
  'drama', 'dream', 'drift', 'drink', 'drive', 'eager', 'eagle', 'early', 'earth', 'ember',
  'empty', 'enemy', 'enter', 'equal', 'equip', 'event', 'every', 'exact', 'extra', 'fable',
  'faith', 'false', 'fancy', 'feast', 'fever', 'fiber', 'field', 'fifth', 'fight', 'final',
  'flame', 'flash', 'fleet', 'flesh', 'float', 'flood', 'floor', 'flora', 'fluid', 'focus',
  'force', 'forge', 'forth', 'found', 'frame', 'fresh', 'front', 'frost', 'fruit', 'gamma',
  'ghost', 'giant', 'glass', 'gleam', 'glide', 'globe', 'glory', 'glove', 'grace', 'grade',
  'grain', 'grand', 'grant', 'graph', 'grasp', 'grass', 'grave', 'great', 'green', 'greet',
  'grind', 'group', 'guard', 'guess', 'guest', 'guide', 'habit', 'happy', 'harsh', 'haste',
  'heart', 'heavy', 'hedge', 'hello', 'hence', 'heroic', 'hollow', 'honey', 'honor', 'horse',
  'hotel', 'house', 'human', 'humor', 'ideal', 'image', 'impact', 'index', 'inner', 'input',
  'ivory', 'jolly', 'judge', 'juice', 'karma', 'kayak', 'knife', 'knock', 'known', 'label',
  'labor', 'lance', 'large', 'laser', 'later', 'laugh', 'layer', 'learn', 'lease', 'least',
  'leave', 'legal', 'lemon', 'level', 'light', 'limit', 'linen', 'links', 'listen', 'local',
  'logic', 'loose', 'lucky', 'lunar', 'lunch', 'magic', 'major', 'maker', 'maple', 'march',
  'match', 'mayor', 'medal', 'media', 'mercy', 'merge', 'merit', 'metal', 'meter', 'micro',
  'might', 'minor', 'minus', 'mirth', 'model', 'modern', 'money', 'month', 'moral', 'motor',
  'mount', 'mouse', 'mouth', 'movie', 'music', 'naive', 'nerve', 'never', 'newer', 'night',
  'noble', 'noise', 'north', 'novel', 'nurse', 'ocean', 'offer', 'often', 'olive', 'omega',
  'onion', 'opera', 'orbit', 'order', 'organ', 'other', 'outer', 'oxide', 'ozone', 'paint',
  'panel', 'paper', 'party', 'patch', 'pause', 'peace', 'pearl', 'pedal', 'phase', 'phone',
  'photo', 'piano', 'piece', 'pilot', 'pitch', 'pivot', 'pixel', 'place', 'plain', 'plane',
  'plant', 'plate', 'plaza', 'plead', 'pluck', 'plumb', 'plume', 'point', 'poise', 'polar',
  'pound', 'power', 'press', 'price', 'pride', 'prime', 'print', 'prior', 'prize', 'probe',
  'prone', 'proof', 'proud', 'prove', 'pulse', 'punch', 'pupil', 'purse', 'queen', 'quest',
  'quick', 'quiet', 'quilt', 'quite', 'quote', 'radar', 'radio', 'raise', 'rally', 'ranch',
  'range', 'rapid', 'ratio', 'reach', 'react', 'ready', 'realm', 'rebel', 'refer', 'relay',
  'relic', 'reply', 'reset', 'resin', 'ridge', 'rifle', 'right', 'rigid', 'river', 'roast',
  'robot', 'rocky', 'rogue', 'roman', 'rough', 'round', 'route', 'royal', 'rugby', 'ruler',
  'rumor', 'rural', 'rusty', 'saint', 'salad', 'salon', 'sauce', 'scale', 'scare', 'scene',
  'scent', 'scope', 'score', 'scout', 'scrap', 'sense', 'serve', 'seven', 'shade', 'shaft',
  'shake', 'shall', 'shame', 'shape', 'share', 'shark', 'sharp', 'sheer', 'sheet', 'shelf',
  'shell', 'shift', 'shine', 'shirt', 'shock', 'shoot', 'shore', 'short', 'shout', 'shown',
  'sight', 'sigma', 'since', 'sixth', 'sixty', 'skill', 'slate', 'sleep', 'slice', 'slide',
  'slope', 'small', 'smart', 'smash', 'smell', 'smile', 'smoke', 'snack', 'snake', 'solid',
  'solve', 'sonic', 'sorry', 'sound', 'south', 'space', 'spare', 'spark', 'speak', 'speed',
  'spell', 'spend', 'spice', 'spike', 'spine', 'spire', 'split', 'spoke', 'spoon', 'sport',
  'spray', 'squad', 'stack', 'staff', 'stage', 'stain', 'stair', 'stake', 'stale', 'stamp',
  'stand', 'stare', 'stark', 'start', 'state', 'steak', 'steal', 'steam', 'steel', 'steep',
  'steer', 'stern', 'stick', 'still', 'sting', 'stock', 'stone', 'stood', 'stool', 'store',
  'storm', 'story', 'stove', 'strap', 'straw', 'strip', 'study', 'stuff', 'style', 'sugar',
  'suite', 'sunny', 'super', 'surge', 'swamp', 'swear', 'sweat', 'sweep', 'sweet', 'swell',
  'swift', 'swing', 'sword', 'table', 'taste', 'teach', 'tempo', 'tense', 'thank', 'theme',
  'there', 'these', 'thick', 'thing', 'think', 'third', 'those', 'three', 'threw', 'throw',
  'thumb', 'tiger', 'tight', 'timer', 'title', 'toast', 'today', 'token', 'topic', 'torch',
  'total', 'touch', 'tough', 'tower', 'trace', 'track', 'trade', 'trail', 'train', 'trait',
  'trash', 'treat', 'trend', 'trial', 'tribe', 'trick', 'tried', 'troop', 'truck', 'truly',
  'trunk', 'trust', 'truth', 'tutor', 'twice', 'twist', 'ultra', 'under', 'union', 'unity',
  'until', 'upper', 'upset', 'urban', 'usage', 'usual', 'valid', 'value', 'valve', 'vapor',
  'vault', 'venue', 'verse', 'video', 'vigor', 'viral', 'visit', 'vital', 'vivid', 'vocal',
  'voice', 'voter', 'wagon', 'waist', 'watch', 'water', 'weary', 'weave', 'wedge', 'weigh',
  'weird', 'whale', 'wheat', 'wheel', 'where', 'which', 'while', 'white', 'whole', 'whose',
  'widen', 'width', 'witch', 'woman', 'world', 'worry', 'worse', 'worst', 'worth', 'would',
  'wound', 'woven', 'wreck', 'wrist', 'write', 'wrong', 'wrote', 'yacht', 'yield', 'young',
  'youth', 'zebra',
]

function generateMatchWords(count = 160) {
  const result = []
  for (let i = 0; i < count; i++) {
    result.push(MATCH_WORDS[Math.floor(Math.random() * MATCH_WORDS.length)])
  }
  return result
}

function makeRoomCode() {
  return String(Math.floor(1000 + Math.random() * 9000))
}

const rooms = new Map()

function send(ws, payload) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload))
  }
}

function broadcastRoomState(room) {
  const p1 = room.players[0]
  const p2 = room.players[1]
  const summary = {
    t: 'room_state',
    code: room.code,
    status: room.status,
    maxHp: MAX_HP,
    p1: p1 ? { heroId: p1.heroId, hp: p1.hp, wpm: p1.wpm, connected: true } : null,
    p2: p2 ? { heroId: p2.heroId, hp: p2.hp, wpm: p2.wpm, connected: true } : null,
  }
  if (p1) send(p1.ws, { ...summary, mySlot: 1 })
  if (p2) send(p2.ws, { ...summary, mySlot: 2 })
}

function startMatch(room) {
  if (room.players.length < 2) return
  room.status = 'playing'
  room.players[0].hp = MAX_HP
  room.players[0].wpm = 0
  room.players[1].hp = MAX_HP
  room.players[1].wpm = 0
  const words = generateMatchWords(180)
  for (const p of room.players) {
    send(p.ws, {
      t: 'match_start',
      words,
      maxHp: MAX_HP,
      mySlot: p.slot,
      p1Hero: room.players[0].heroId,
      p2Hero: room.players[1].heroId,
    })
  }
}

const wss = new WebSocketServer({
  port: PORT,
  perMessageDeflate: false,
})

wss.on('connection', (ws, req) => {
  // Disable Nagle's algorithm so every keystroke packet flushes immediately
  req.socket?.setNoDelay?.(true)

  let currentRoom = null
  let playerObj = null

  ws.on('message', (raw) => {
    let msg
    try {
      msg = JSON.parse(raw.toString())
    } catch {
      return
    }

    if (msg.t === 'create') {
      if (currentRoom) leaveRoom(currentRoom, playerObj)
      let code = makeRoomCode()
      while (rooms.has(code)) code = makeRoomCode()

      playerObj = {
        ws,
        slot: 1,
        heroId: msg.heroId || 'ronin',
        hp: MAX_HP,
        wpm: 0,
      }
      currentRoom = {
        code,
        status: 'lobby',
        players: [playerObj],
      }
      rooms.set(code, currentRoom)
      broadcastRoomState(currentRoom)
      return
    }

    if (msg.t === 'join') {
      const code = String(msg.code || '').trim().toUpperCase()
      const room = rooms.get(code)
      if (!room) {
        send(ws, { t: 'error', message: 'Room not found' })
        return
      }
      if (room.players.length >= 2) {
        send(ws, { t: 'error', message: 'Room is full' })
        return
      }
      if (currentRoom && currentRoom !== room) {
        leaveRoom(currentRoom, playerObj)
      }
      playerObj = {
        ws,
        slot: room.players[0]?.slot === 1 ? 2 : 1,
        heroId: msg.heroId || 'ronin',
        hp: MAX_HP,
        wpm: 0,
      }
      if (playerObj.slot === 1) {
        room.players.unshift(playerObj)
      } else {
        room.players.push(playerObj)
      }
      currentRoom = room
      broadcastRoomState(room)
      return
    }

    if (!currentRoom || !playerObj) return

    if (msg.t === 'hero') {
      playerObj.heroId = msg.heroId || 'ronin'
      const opp = currentRoom.players.find((p) => p !== playerObj)
      if (opp) {
        send(opp.ws, { t: 'opp_hero', heroId: playerObj.heroId })
      }
      broadcastRoomState(currentRoom)
      return
    }

    if (msg.t === 'start' || msg.t === 'rematch') {
      if (currentRoom.players.length === 2) {
        startMatch(currentRoom)
      }
      return
    }

    if (msg.t === 'hit') {
      if (currentRoom.status !== 'playing') return
      const opp = currentRoom.players.find((p) => p !== playerObj)
      if (!opp) return

      const dmg = Math.max(1, Math.min(180, Number(msg.d) || 0))
      playerObj.wpm = Number(msg.w) || playerObj.wpm
      opp.hp = Math.max(0, opp.hp - dmg)

      // Immediate zero-delay relay to opponent
      send(opp.ws, {
        t: 'opp_hit',
        d: dmg,
        h: Boolean(msg.h),
        f: Boolean(msg.f),
        w: playerObj.wpm,
        c: Number(msg.c) || 0,
        myHp: opp.hp,
        oppHp: playerObj.hp,
      })

      if (opp.hp <= 0) {
        currentRoom.status = 'finished'
        for (const p of currentRoom.players) {
          send(p.ws, {
            t: 'match_over',
            winnerSlot: playerObj.slot,
            myHp: p.hp,
            oppHp: p === playerObj ? opp.hp : playerObj.hp,
            oppWpm: p === playerObj ? opp.wpm : playerObj.wpm,
          })
        }
      }
      return
    }

    if (msg.t === 'leave') {
      leaveRoom(currentRoom, playerObj)
      currentRoom = null
      playerObj = null
    }
  })

  ws.on('close', () => {
    if (currentRoom && playerObj) {
      leaveRoom(currentRoom, playerObj)
      currentRoom = null
      playerObj = null
    }
  })
})

function leaveRoom(room, leaving) {
  room.players = room.players.filter((p) => p !== leaving)
  if (room.players.length === 0) {
    rooms.delete(room.code)
    return
  }
  room.status = 'lobby'
  for (const p of room.players) {
    p.hp = MAX_HP
    send(p.ws, { t: 'opp_left' })
  }
  broadcastRoomState(room)
}

console.log(`[typing-fight-server] WebSocket server listening on ws://localhost:${PORT}`)
