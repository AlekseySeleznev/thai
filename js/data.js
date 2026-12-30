/* The course content. Everything you may want to change lives in this file.
 *
 * WORDS   in the order they are learned, five a day.
 *         tones: one for each syllable: mid, low, falling, high, rising.
 *         en is only shown while "Peek" is held down.
 * PHRASES a phrase appears as soon as all its words are known.
 *         In parts: P = ครับ/ค่ะ, Q = ครับ/คะ (questions), I = ผม/ฉัน.
 * EAR     the listening steps, easiest first.
 * photo   a picture in img/ (img/CREDITS.md says where it is from); pic is used when there is none.
 *         badge = a small sign on the corner of the photo.
 *
 * To add a word: copy a line, give it a new id, put it at the end.
 * Never change an id that is in use: the progress is saved under it.
 */

const MY_NAME = { th: 'อเล็กซ์', tones: ['low', 'high'] };

const WORDS = [
  // 1
  { id: 'hello',    th: 'สวัสดี',   en: 'hello, goodbye',        tones: ['low', 'low', 'mid'],     pic: '🙏', photo: 'hello' },
  { id: 'P',        th: '',         en: 'the polite ending',     tones: [],                        pic: '💬😊' },
  { id: 'thanks',   th: 'ขอบคุณ',   en: 'thank you',             tones: ['low', 'mid'],            pic: '🎁😊' },
  { id: 'nevermind', th: 'ไม่เป็นไร', en: "it's OK, no problem",  tones: ['falling', 'mid', 'mid'], pic: '😌👌' },
  { id: 'sorry',    th: 'ขอโทษ',    en: 'sorry, excuse me',      tones: ['rising', 'falling'],     pic: '😣🙏' },
  // 2
  { id: 'yes',      th: 'ใช่',      en: "yes, that's right",     tones: ['falling'],               pic: '✅' },
  { id: 'not',      th: 'ไม่',      en: 'no, not',               tones: ['falling'],               pic: '❌' },
  { id: 'I',        th: '',         en: 'I, me',                 tones: [],                        pic: '🙋' },
  { id: 'name',     th: 'ชื่อ',     en: 'name',                  tones: ['falling'],               pic: '📛' },
  { id: 'you',      th: 'คุณ',      en: 'you',                   tones: ['mid'],                   pic: '🫵' },
  // 3
  { id: 'good',     th: 'ดี',       en: 'good',                  tones: ['mid'],                   pic: '👍' },
  { id: 'like',     th: 'ชอบ',      en: 'to like',               tones: ['falling'],               pic: '😍' },
  { id: 'rice',     th: 'ข้าว',     en: 'rice',                  tones: ['falling'],               pic: '🍚', photo: 'rice' },
  { id: 'water',    th: 'น้ำ',      en: 'water',                 tones: ['high'],                  pic: '💧', photo: 'water' },
  { id: 'chicken',  th: 'ไก่',      en: 'chicken',               tones: ['low'],                   pic: '🐔', photo: 'chicken' },
  // 4
  { id: 'egg',      th: 'ไข่',      en: 'egg',                   tones: ['low'],                   pic: '🥚', photo: 'egg' },
  { id: 'pork',     th: 'หมู',      en: 'pig, pork',             tones: ['rising'],                pic: '🐷', photo: 'pork' },
  { id: 'fish',     th: 'ปลา',      en: 'fish',                  tones: ['mid'],                   pic: '🐟', photo: 'fish' },
  { id: 'eat',      th: 'กิน',      en: 'to eat',                tones: ['mid'],                   pic: '🍽️', photo: 'eat', badge: '👄' },
  { id: 'take',     th: 'เอา',      en: "I'll have, I want",     tones: ['mid'],                   pic: '🤲' },
  // 5
  { id: 'mayhave',  th: 'ขอ',       en: 'may I have',            tones: ['rising'],                pic: '🫴' },
  { id: 'abit',     th: 'หน่อย',    en: 'a little (makes a request soft)', tones: ['low'],         pic: '🤏' },
  { id: 'coffee',   th: 'กาแฟ',     en: 'coffee',                tones: ['mid', 'mid'],            pic: '☕', photo: 'coffee' },
  { id: 'tea',      th: 'ชา',       en: 'tea',                   tones: ['mid'],                   pic: '🍵', photo: 'tea' },
  { id: 'ice',      th: 'น้ำแข็ง',  en: 'ice',                   tones: ['high', 'rising'],        pic: '🧊', photo: 'ice' },
  // 6
  { id: 'spicy',    th: 'เผ็ด',     en: 'spicy',                 tones: ['low'],                   pic: '🌶️', photo: 'spicy' },
  { id: 'tasty',    th: 'อร่อย',    en: 'tasty',                 tones: ['low', 'low'],            pic: '😋', photo: 'tasty', badge: '😋' },
  { id: 'hungry',   th: 'หิว',      en: 'hungry',                tones: ['rising'],                pic: '😫🍽️' },
  { id: 'have',     th: 'มี',       en: 'to have, there is',     tones: ['mid'],                   pic: '🧺' },
  { id: 'question', th: 'ไหม',      en: 'makes a yes/no question', tones: ['rising'],              pic: '❓' },
  // 7
  { id: 'thisone',  th: 'อันนี้',   en: 'this one',              tones: ['mid', 'high'],           pic: '👇📦' },
  { id: 'howmuch',  th: 'เท่าไหร่', en: 'how much?',             tones: ['falling', 'low'],        pic: '💰❓' },
  { id: 'baht',     th: 'บาท',      en: 'baht',                  tones: ['low'],                   pic: '🪙', photo: 'baht' },
  { id: 'five',     th: 'ห้า',      en: 'five',                  tones: ['falling'],               pic: '<b class="num">5</b>' },
  { id: 'expensive', th: 'แพง',     en: 'expensive',             tones: ['mid'],                   pic: '💸', photo: 'expensive', badge: '💸' },
  // 8
  { id: 'what',     th: 'อะไร',     en: 'what?',                 tones: ['low', 'mid'],            pic: '🤷' },
  { id: 'one',      th: 'หนึ่ง',    en: 'one',                   tones: ['low'],                   pic: '<b class="num">1</b>' },
  { id: 'two',      th: 'สอง',      en: 'two',                   tones: ['rising'],                pic: '<b class="num">2</b>' },
  { id: 'big',      th: 'ใหญ่',     en: 'big',                   tones: ['low'],                   pic: '<b class="big"></b>', photo: 'big' },
  { id: 'red',      th: 'แดง',      en: 'red',                   tones: ['mid'],                   pic: '🔴' },
  // 9
  { id: 'three',    th: 'สาม',      en: 'three',                 tones: ['rising'],                pic: '<b class="num">3</b>' },
  { id: 'small',    th: 'เล็ก',     en: 'small',                 tones: ['high'],                  pic: '<b class="small"></b>', photo: 'small' },
  { id: 'white',    th: 'ขาว',      en: 'white',                 tones: ['rising'],                pic: '⚪' },
  { id: 'go',       th: 'ไป',       en: 'to go',                 tones: ['mid'],                   pic: '🏃💨' },
  { id: 'market',   th: 'ตลาด',     en: 'market',                tones: ['low', 'low'],            pic: '🥬🍅🐟', photo: 'market' },
  // 10
  { id: 'four',     th: 'สี่',      en: 'four',                  tones: ['low'],                   pic: '<b class="num">4</b>' },
  { id: 'toilet',   th: 'ห้องน้ำ',  en: 'toilet',                tones: ['falling', 'high'],       pic: '🚻', photo: 'toilet' },
  { id: 'where',    th: 'ที่ไหน',   en: 'where?',                tones: ['falling', 'rising'],     pic: '📍❓' },
  { id: 'beat',     th: 'อยู่',     en: 'to be somewhere, to stay', tones: ['low'],                pic: '📍' },
  { id: 'school',   th: 'โรงเรียน', en: 'school',                tones: ['mid', 'mid'],            pic: '🏫', photo: 'school' },
  // 11
  { id: 'come',     th: 'มา',       en: 'to come',               tones: ['mid'],                   pic: '🫴🚶' },
  { id: 'home',     th: 'บ้าน',     en: 'home, house',           tones: ['falling'],               pic: '🏠', photo: 'home' },
  { id: 'car',      th: 'รถ',       en: 'car',                   tones: ['high'],                  pic: '🚗', photo: 'car' },
  { id: 'teacher',  th: 'ครู',      en: 'teacher',               tones: ['mid'],                   pic: '🧑‍🏫', photo: 'teacher' },
  { id: 'near',     th: 'ใกล้',     en: 'near',                  tones: ['falling'],               pic: '<i class="near">🧍🏠</i>' },
  // 12
  { id: 'far',      th: 'ไกล',      en: 'far',                   tones: ['mid'],                   pic: '<i class="far">🧍<u></u>🏠</i>' },
  { id: 'left',     th: 'ซ้าย',     en: 'left',                  tones: ['high'],                  pic: '⬅️' },
  { id: 'right',    th: 'ขวา',      en: 'right',                 tones: ['rising'],                pic: '➡️' },
  { id: 'friend',   th: 'เพื่อน',   en: 'friend',                tones: ['falling'],               pic: '🧑‍🤝‍🧑', photo: 'friend' },
  { id: 'today',    th: 'วันนี้',   en: 'today',                 tones: ['mid', 'high'],           pic: '📅' },
];

/* Little words that only live inside phrases */
const EXTRA = {
  myname: { th: MY_NAME.th, tones: MY_NAME.tones, pic: '📛' },
  be:     { th: 'เป็น', tones: ['mid'],    pic: '🟰' },
  colour: { th: 'สี',   tones: ['rising'], pic: '🎨' },
  piece:  { th: 'อัน',  tones: ['mid'],    pic: '📦' },
};

const PHRASES = [
  { id: 'hello-p',     parts: ['hello', 'P'],                      en: 'Hello.' },
  { id: 'thanks-p',    parts: ['thanks', 'P'],                     en: 'Thank you.' },
  { id: 'my-name',     parts: ['I', 'name', 'myname', 'P'],        en: 'My name is Alex.' },
  { id: 'not-right',   parts: ['not', 'yes', 'P'],                 en: "No, that's not right." },
  { id: 'like-chicken', parts: ['I', 'like', 'chicken', 'P'],      en: 'I like chicken.' },
  { id: 'take-chicken', parts: ['take', 'chicken', 'P'],           en: "I'll have chicken." },
  { id: 'no-want',     parts: ['not', 'take', 'P'],                en: "No, thanks. I don't want it." },
  { id: 'water-please', parts: ['mayhave', 'water', 'abit', 'P'],  en: 'Water, please.' },
  { id: 'no-ice',      parts: ['not', 'take', 'ice', 'P'],         en: 'No ice, please.' },
  { id: 'not-spicy',   parts: ['mayhave', 'not', 'spicy', 'P'],    en: 'Not spicy, please.' },
  { id: 'is-spicy',    parts: ['spicy', 'question', 'Q'],          en: 'Is it spicy?' },
  { id: 'have-egg',    parts: ['have', 'egg', 'question', 'Q'],    en: 'Do you have eggs?' },
  { id: 'how-much',    parts: ['thisone', 'howmuch', 'Q'],         en: 'How much is this?' },
  { id: 'what-this',   parts: ['thisone', 'what', 'Q'],            en: 'What is this?' },
  { id: 'your-name',   parts: ['you', 'name', 'what', 'Q'],        en: 'What is your name?' },
  { id: 'two-pieces',  parts: ['take', 'two', 'piece', 'P'],       en: 'Two, please.' },
  { id: 'big-one',     parts: ['have', 'piece', 'big', 'question', 'Q'], en: 'Do you have a big one?' },
  { id: 'red-one',     parts: ['take', 'colour', 'red', 'P'],      en: "I'll take the red one." },
  { id: 'go-market',   parts: ['I', 'go', 'market', 'P'],          en: "I'm going to the market." },
  { id: 'where-toilet', parts: ['toilet', 'beat', 'where', 'Q'],   en: 'Where is the toilet?' },
  { id: 'am-teacher',  parts: ['I', 'be', 'teacher', 'P'],         en: "I'm a teacher." },
  { id: 'is-far',      parts: ['far', 'question', 'Q'],            en: 'Is it far?' },
  { id: 'fish-please', parts: ['mayhave', 'fish', 'P'],            en: 'Fish, please.' },
  { id: 'hungry-rice', parts: ['I', 'hungry', 'rice'],             en: "I'm hungry." },
  { id: 'this-one',    parts: ['take', 'thisone'],                 en: "I'll take this one." },
  { id: 'two-how-much', parts: ['two', 'piece', 'howmuch'],        en: 'How much for two?' },
  { id: 'where-are-you', parts: ['you', 'beat', 'where'],          en: 'Where are you?' },
  { id: 'your-home',   parts: ['home', 'you', 'beat', 'where'],    en: 'Where is your home?' },
  { id: 'today-school', parts: ['today', 'I', 'go', 'school', 'P'], en: "Today I'm going to school." },
];

/* Words that are only for the ear exercise */
const EAR_WORDS = [
  { id: 'field',    th: 'นา',   en: 'rice field',  tones: ['mid'],     pic: '🌾', photo: 'field' },
  { id: 'face',     th: 'หน้า', en: 'face',        tones: ['falling'], pic: '😀', photo: 'face' },
  { id: 'thick',    th: 'หนา',  en: 'thick',       tones: ['rising'],  pic: '📚', photo: 'thick' },
  { id: 'horse',    th: 'ม้า',  en: 'horse',       tones: ['high'],    pic: '🐴', photo: 'horse' },
  { id: 'dog',      th: 'หมา',  en: 'dog',         tones: ['rising'],  pic: '🐶', photo: 'dog' },
  { id: 'throw',    th: 'ปา',   en: 'to throw',    tones: ['mid'],     pic: '🤾', photo: 'throw' },
  { id: 'forest',   th: 'ป่า',  en: 'forest',      tones: ['low'],     pic: '🌳🌲', photo: 'forest' },
  { id: 'aunt',     th: 'ป้า',  en: 'aunt',        tones: ['falling'], pic: '👵', photo: 'aunt' },
  { id: 'cloth',    th: 'ผ้า',  en: 'cloth',       tones: ['falling'], pic: '🧣', photo: 'cloth' },
  { id: 'cliff',    th: 'ผา',   en: 'cliff',       tones: ['rising'],  pic: '⛰️', photo: 'cliff' },
  { id: 'trade',    th: 'ค้า',  en: 'to sell, to trade', tones: ['high'], pic: '🛒', photo: 'trade' },
  { id: 'leg',      th: 'ขา',   en: 'leg',         tones: ['rising'],  pic: '🦵', photo: 'leg' },
  { id: 'galangal', th: 'ข่า',  en: 'galangal (a root like ginger)', tones: ['low'], pic: '🫚', photo: 'galangal' },
  { id: 'value',    th: 'ค่า',  en: 'price, value', tones: ['falling'], pic: '🏷️', photo: 'value' },
  { id: 'ka',       th: 'ค่ะ',  en: 'the polite ending of women', tones: ['falling'], pic: '👩💬' },
  { id: 'kha',      th: 'คะ',   en: 'the polite ending of women in a question', tones: ['high'], pic: '👩❓' },
];

/* cue: what to listen for. tone = the line, air = a puff of air, length = short or long.
   Every set has at least one real person who says all its words (folders in audio/). */
const EAR = [
  { cue: 'tone',   sets: [['thick', 'face'], ['cliff', 'cloth'], ['white', 'rice']] },         // rising, falling
  { cue: 'tone',   sets: [['field', 'face'], ['throw', 'aunt']] },                             // mid, falling
  { cue: 'tone',   sets: [['throw', 'forest']] },                                              // mid, low
  { cue: 'tone',   sets: [['horse', 'dog'], ['trade', 'leg']] },                               // high, rising
  { cue: 'tone',   sets: [['trade', 'galangal']] },                                            // high, low
  { cue: 'tone',   sets: [['come', 'horse']] },                                                // mid, high
  { cue: 'air',    sets: [['chicken', 'egg'], ['aunt', 'cloth']], strong: ['egg', 'cloth'] },
  { cue: 'length', sets: [['ka', 'value'], ['kha', 'trade']], strong: ['value', 'trade'] },
  { cue: 'tone',   sets: [['come', 'horse', 'dog'], ['throw', 'forest', 'aunt'], ['field', 'face', 'thick']] },
];
const EAR_VERSION = 2;            // one more when the steps change: the ear exercise then starts from step 1

const PER_LESSON = 5;
