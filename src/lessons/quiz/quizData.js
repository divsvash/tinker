export const QUESTIONS = [
  {
    q: 'Which one is a file?',
    art: { icon: 'cat', name: 'cat.png' },
    opts: ['the picture of the cat', 'the folder full of pictures', 'the whole desk'],
    right: 0,
    why: 'The picture is a file. A file is one single thing you can open.',
  },
  {
    q: 'What does a folder do?',
    art: { icon: 'folderPhoto', name: 'pictures' },
    opts: ['keeps files together', 'makes files smaller', 'deletes files'],
    right: 0,
    why: 'A folder is a box for keeping files together, so you can find them.',
  },
  {
    q: 'You save a drawing. Where does it go?',
    art: { icon: 'beach', name: 'my-drawing' },
    opts: ['into a folder, to keep', 'into the screen', 'it is gone for ever'],
    right: 0,
    why: 'Saving puts your work away so it is still there tomorrow.',
  },
  {
    q: 'The end of a name, like .png, tells you...',
    art: { icon: null, name: 'cat.png' },
    opts: ['what kind of file it is', 'how big it is', 'who made it'],
    right: 0,
    why: '.png is a picture, .mp3 is sound, .mp4 is a video. The end tells you the kind.',
  },
]
