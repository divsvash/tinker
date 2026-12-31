import { useCallback, useEffect, useRef, useState } from 'react'
import { Buddy } from '../../components/Buddy.jsx'
import { Bubble } from '../../components/Bubble.jsx'
import { FinishBanner } from '../../components/FinishBanner.jsx'
import { ICONS } from '../../components/icons.jsx'
import { LessonScreen } from '../../components/LessonScreen.jsx'
import { ScreenTop } from '../../components/ScreenTop.jsx'
import { useBuddyMood } from '../../hooks/useBuddyMood.js'
import { useDragSpring } from '../../hooks/useDragSpring.js'
import { useFlash } from '../../hooks/useFlash.js'
import { useOnShow } from '../../hooks/useOnShow.js'
import { burst, ring } from '../../lib/fx'
import { pick, rand } from '../../lib/math'
import { sfx } from '../../lib/sound'
import { useProgress } from '../../state/ProgressContext.jsx'
import { useRouter } from '../../state/RouterContext.jsx'
import { useSpeech } from '../../state/SpeechContext.jsx'
import { BAD, DROPS, FILES, FOLDERS, GOOD, PEEK_COLORS, TILTS } from './deskData.js'

const emptyPeeks = () => ({ photo: [], music: [], video: [] })

function folderCenter(folder) {
  const body = folder.querySelector('.f-body').getBoundingClientRect()
  return { x: body.left + body.width / 2, y: body.top + body.height * 0.44, h: body.height }
}

/** House one: drag every file into the folder that suits it. */
export function DeskLesson() {
  const { show } = useRouter()
  const { say } = useSpeech()
  const { markDone } = useProgress()
  const [buddyRef, mood] = useBuddyMood()

  const [files, setFiles] = useState(FILES)
  const [peeks, setPeeks] = useState(emptyPeeks)
  const [picked, setPicked] = useState(null)
  const [hot, setHot] = useState(null)
  const [banner, setBanner] = useState(false)
  const [flash, flashFor] = useFlash()

  const { screen } = useRouter()
  const filesRef = useRef(null)
  const sayTimer = useRef(0)
  const screenRef = useRef(screen)
  screenRef.current = screen
  const drag = useDragSpring({
    rootRef: filesRef,
    itemSelector: '.file',
    targetSelector: '.folder',
    placeholder: true,
    onPick: () => {
      sfx('pick')
      mood(null)
      say('where does it go?')
    },
    onTap: (el) => selectFile(el.dataset.id),
    onDragMove: (el, point, target) => setHot(target ? target.dataset.kind : null),
    onDrop: (el, target) => {
      const file = files.find((f) => f.id === el.dataset.id)
      if (!target) return { after: () => sfx('drop') }
      const center = folderCenter(target)
      if (target.dataset.kind === file.kind) {
        return { fly: { cx: center.x, cy: center.y }, then: () => accept(file, target) }
      }
      return { after: () => reject(file, target) }
    },
  })

  const finish = useCallback(() => {
    markDone('desk')
    sfx('win')
    mood('happy')
    say('all tidy!')
    setBanner(true)
    const desk = document.getElementById('desk')
    const rect = desk.getBoundingClientRect()
    burst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.4, { count: 34, spread: 260 })
    setTimeout(() => burst(rect.left + rect.width * 0.3, rect.top + rect.height * 0.5, { count: 22, spread: 200 }), 220)
    setTimeout(() => burst(rect.left + rect.width * 0.72, rect.top + rect.height * 0.45, { count: 22, spread: 200 }), 420)
    FOLDERS.forEach((folder, i) => setTimeout(() => flashFor(folder.kind, 'psst', 1500), i * 110))
  }, [flashFor, markDone, mood, say])

  const accept = useCallback(
    (file, folder) => {
      const kind = folder.dataset.kind
      const center = folderCenter(folder)
      const remaining = files.length - 1
      drag.flipItems('.file', () => {
        drag.removePlaceholder()
        setFiles((current) => current.filter((f) => f.id !== file.id))
        setPeeks((current) => ({
          ...current,
          [kind]: [
            ...current[kind],
            { tilt: rand(-8, 8).toFixed(1), color: pick(PEEK_COLORS), dy: rand(-3, 1).toFixed(1) },
          ],
        }))
      })
      flashFor(kind, 'hit', 460)
      sfx('right')
      burst(center.x, center.y - center.h * 0.2, { count: 14, spread: 130 })
      ring(center.x, center.y - center.h * 0.2, FOLDERS.find((f) => f.kind === kind)?.color)
      mood('happy')
      say(pick(GOOD))
      if (remaining <= 0) setTimeout(finish, 520)
    },
    [drag, files.length, finish, flashFor, mood, say],
  )

  const reject = useCallback(
    (file, folder) => {
      flashFor(folder.dataset.kind, 'nope', 420)
      flashFor(file.kind, 'psst', 1500)
      sfx('wrong')
      mood('oops')
      say(pick(BAD))
    },
    [flashFor, mood, say],
  )

  const selectFile = useCallback(
    (id) => {
      setPicked((current) => {
        if (current === id) return null
        sfx('pick')
        say('now pick a folder')
        return id
      })
    },
    [say],
  )

  const reset = useCallback(() => {
    setFiles(FILES)
    setPeeks(emptyPeeks())
    setPicked(null)
    setBanner(false)
  }, [])

  const onFolderClick = useCallback(
    (event) => {
      const folder = event.target.closest?.('.folder')
      if (!folder || drag.busy.current) return
      if (!picked) {
        sfx('tap')
        flashFor(folder.dataset.kind, 'nope', 400)
        return
      }
      const file = files.find((f) => f.id === picked)
      if (!file) return
      if (folder.dataset.kind === file.kind) {
        setPicked(null)
        const center = folderCenter(folder)
        const card = filesRef.current?.querySelector(`[data-drag-key="${file.id}"]`)
        if (card) drag.launch(card, center.x, center.y, () => accept(file, folder))
        else accept(file, folder)
      } else {
        setPicked(null)
        reject(file, folder)
      }
    },
    [accept, drag, files, flashFor, picked, reject],
  )

  useOnShow('desk', () => {
    if (files.length === 0) reset()
    setPicked(null)
    say('put everything away')
    clearTimeout(sayTimer.current)
    sayTimer.current = setTimeout(() => {
      if (screenRef.current === 'desk') say('drag a file to its folder')
    }, 2200)
  })

  useEffect(() => () => clearTimeout(sayTimer.current), [])

  return (
    <LessonScreen id="desk">
      <ScreenTop title="tidy the desk" onHome={() => show('home')} />

      <div className="stage">
        <div className="buddy-row">
          <Buddy svgRef={buddyRef} />
          <Bubble />
        </div>

        <div className="desk" id="desk">
          <div className="files" ref={filesRef}>
            {files.map((file, i) => (
              <div
                key={file.id}
                className={`file${picked === file.id ? ' picked' : ''}`}
                role="button"
                tabIndex={0}
                data-id={file.id}
                data-kind={file.kind}
                data-drag-key={file.id}
                aria-label={file.name}
                style={{ '--tilt': `${TILTS[i % 6]}deg`, '--dy': `${DROPS[i % 6]}px` }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  event.preventDefault()
                  selectFile(file.id)
                }}
              >
                {ICONS[file.icon]}
                <span className="fname">{file.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="shelf" onClick={onFolderClick}>
          {FOLDERS.map((folder) => (
            <div
              key={folder.kind}
              className={['folder', flash[folder.kind] || '', hot === folder.kind ? 'hot' : '']
                .filter(Boolean)
                .join(' ')}
              role="button"
              tabIndex={0}
              data-kind={folder.kind}
              aria-label={`${folder.name} folder`}
              style={{ '--fc': folder.color, '--fcd': folder.dark }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                onFolderClick({ target: event.currentTarget })
              }}
            >
              <div className="f-body">
                <div className="f-tab" />
                <div className="f-peek">
                  {peeks[folder.kind].map((peek, i) => (
                    <div
                      key={i}
                      className="peek"
                      style={{
                        '--ptilt': `${peek.tilt}deg`,
                        '--pc': peek.color,
                        '--pdy': `${peek.dy}px`,
                      }}
                    />
                  ))}
                </div>
                <div className="f-front">
                  {ICONS[folder.icon]}
                  <span className="f-name">{folder.name}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <FinishBanner
          open={banner}
          confetti={false}
          title="desk is clear"
          subtitle="six files, all in their place"
          onAgain={reset}
          onHome={() => show('home')}
        />
      </div>
    </LessonScreen>
  )
}
