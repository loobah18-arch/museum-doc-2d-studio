// Verified factual beats for the 1990 Isabella Stewart Gardner Museum heist.
// Written following blader/humanizer (plain spoken English, zero AI filler),
// viral-youtube-shorts (3s hook, escalation, loop-back ending), and
// Moh4696/cinematic-skill (one hero visual per line).

export const CASE_BEATS = {
  '1990 Midnight Museum Heist': {
    title: '1990 Midnight Museum Heist',
    subtitle: 'BOSTON, MARCH 18, 1990',
    voice: 'en-US-AndrewNeural',
    photos: [
      { id: 'empty_frames', file: 'File:Empty Frames at Isabella Stewart Gardner Museum.jpg', caption: 'Empty frames still hanging in Boston', credit: 'Public domain · Wikimedia Commons' },
      { id: 'rembrandt', file: 'File:Rembrandt Christ in the Storm on the Lake of Galilee.jpg', caption: 'Rembrandt · Storm on the Sea of Galilee (1633)', credit: 'Public domain · Wikimedia Commons' },
      { id: 'vermeer', file: 'File:Vermeer The Concert.jpg', caption: 'Vermeer · The Concert (c. 1664)', credit: 'Public domain · Wikimedia Commons' },
      { id: 'rembrandt_frame', file: 'File:The stolen Rembrandt frames.jpg', caption: 'Cut straight from the stretcher', credit: 'Public domain · Wikimedia Commons' },
    ],
    beats: [
      {
        id: 'hook',
        line: 'In 1990, two men in fake cop uniforms walked into a Boston museum.',
        focus: { x: 0, y: 0, zoom: 1.0 },
        hero: 'empty_frames',
        stamp: { text: 'FAKE POLICE', color: '#dc2626', onWord: 'fake' },
      },
      {
        id: 'buzz',
        line: 'The night guard broke protocol and buzzed them through the side door.',
        focus: { x: 960, y: -120, zoom: 1.06 },
        hero: 'log_card',
        card: { title: 'SECURITY LOG // 01:24 AM', rows: ['SIDE DOOR BUZZER: OPEN', 'BADGE CHECK: SKIPPED', 'DISPATCH CALL: NONE'] },
        highlight: 'SKIPPED',
      },
      {
        id: 'cuffed',
        line: 'Minutes later, both guards were handcuffed and taped inside the basement.',
        focus: { x: 1850, y: 120, zoom: 1.04 },
        hero: 'timeline',
        stamp: { text: '81 MINUTES', color: '#f59e0b', onWord: 'minutes' },
      },
      {
        id: 'rembrandt',
        line: 'Thieves sliced Rembrandt’s only seascape straight out of its gold frame.',
        focus: { x: 2700, y: -180, zoom: 1.08 },
        hero: 'rembrandt',
        stamp: { text: 'STOLEN', color: '#dc2626', onWord: 'sliced' },
      },
      {
        id: 'vermeer',
        line: 'Then they took Vermeer’s The Concert — one of only thirty-four left.',
        focus: { x: 3550, y: 120, zoom: 1.08 },
        hero: 'vermeer',
        counter: { value: '34 LEFT', label: 'VERMEER WORKS ON EARTH' },
      },
      {
        id: 'frames',
        line: 'By 2:45 AM, thirteen masterpieces vanished. Only empty frames stayed behind.',
        focus: { x: 3450, y: 980, zoom: 1.05 },
        hero: 'rembrandt_frame',
        stamp: { text: '13 MISSING', color: '#dc2626', onWord: 'thirteen' },
      },
      {
        id: 'value',
        line: 'The FBI puts the total loss at five hundred million dollars.',
        focus: { x: 2250, y: 1050, zoom: 1.1 },
        hero: 'value_card',
        counter: { value: '$500M', label: 'ESTIMATED TOTAL VALUE' },
      },
      {
        id: 'reward',
        line: 'The museum still offers a ten million dollar reward for tips.',
        focus: { x: 1120, y: 1020, zoom: 1.06 },
        hero: 'reward_card',
        counter: { value: '$10M', label: 'ACTIVE REWARD OFFERED' },
      },
      {
        id: 'loop',
        line: 'Thirty-five years later, those frames wait for two fake cops to slip up.',
        focus: { x: 0, y: 0, zoom: 0.88 },
        hero: 'empty_frames',
        stamp: { text: 'UNSOLVED', color: '#dc2626', onWord: 'unsolved' },
      },
    ],
  },
};

export function pickCase(topic = '') {
  const clean = String(topic || '').trim();
  return CASE_BEATS[clean] || CASE_BEATS['1990 Midnight Museum Heist'];
}
