# Thai, a little every day

A small trainer for spoken Thai: ears first, then speaking. About 15 minutes a day, or 3 on a busy day.

## On the phone

Open the address of this site, put the app on the home screen, and open it from there.
It works without the internet after the first time.

## On the Mac

Double-click **start.command**. The app opens in the browser at `http://localhost:8123`.
(If the Mac asks the first time: right-click the file, then Open.)

## Progress

It is saved after every answer, in the browser of the device (`localStorage`, key `thai.v1`).
Every device and every address has its own progress. To put two together:
Settings, "Save a copy" on one, "Bring back a copy" on the other. Nothing is lost: the newer answer about a word wins.
A copy now and then is a good idea anyway.

## One day

1. **Ear** 👂 Two or three pictures, one sound. Which one was it?
2. **Say it** 🗣️ Picture, say it aloud, listen. "Not yet" brings it back soon, "I said it" later and later.
3. **New** ✨ Five new words and two or three phrases, once a day. None when more than 25 cards wait.
4. **Mission** 🚪 One phrase to say to a real person. The next day the app asks how it went.

The line under a picture is the melody of the word (its tone). With 🎤 your own voice is drawn over it.
That is only a picture to compare, not a mark.

🤖 on the listen button = the voice of the device, until somebody records the phrase.

## Voices

`audio/ucla..` = one speaker each (the ear exercise uses these), `audio/native`, `audio/native2` = many people.
Where they are from: `credits.html`. Not for commercial use (the UCLA recordings are CC BY-NC).

**check.html**: a Thai friend hears every recording and says whether it is right. At the end the wrong ones can be copied.

**record.html**: only on the Mac, with start.command running (`http://localhost:8123/record.html`).
Red button, speak; it stops and saves by itself. What nobody has said yet comes first.
Files: `audio/a` (man), `audio/b` (woman). They stay on this Mac and are never uploaded (`.gitignore`).

## Change something

`js/data.js`: a word is one line in `WORDS`: `id` (also the name of its sound file), Thai, English, tones, picture.
A phrase is a list of word ids in `PHRASES`; it appears when all its words are known. P = ครับ/ค่ะ, Q = ครับ/คะ, I = ผม/ฉัน.
Add new words **at the end** of the list and keep the ids: the progress hangs on them.
Photos: `img/<name>.jpg`, square, 440 px.

Before every upload run this, or phones keep the old files:

```bash
python3 serve.py --list
```

## Files

| | |
|---|---|
| `js/app.js` | the screens |
| `js/data.js` | words, phrases, ear steps |
| `js/fsrs.js` | when a card comes back (FSRS-5, 90 %) |
| `js/store.js` | progress, saving, putting two copies together |
| `js/voice.js`, `js/tone.js`, `js/pitch.js` | sound, tone lines, microphone |
| `sw.js` | use without the internet |
| `recordings.js`, `files.js` | lists of the files, written by `serve.py` |
