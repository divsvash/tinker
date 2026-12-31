import { AddingLesson } from './adding/AddingLesson.jsx'
import { BitsLesson } from './bits/BitsLesson.jsx'
import { DeskLesson } from './desk/DeskLesson.jsx'
import { PatternsLesson } from './patterns/PatternsLesson.jsx'
import { ProgramLesson } from './program/ProgramLesson.jsx'
import { QuizLesson } from './quiz/QuizLesson.jsx'
import { SavingLesson } from './saving/SavingLesson.jsx'
import { ShapesLesson } from './shapes/ShapesLesson.jsx'

/**
 * The whole town, in street order.
 *
 * A lesson is one entry here plus one component file: id, the name on the
 * house, an icon, the colours the house is painted in, the component, and
 * whether it is locked. Nothing else in the app knows about houses.
 */

export const LESSONS = [
  {
    id: 'desk',
    name: 'tidy the desk',
    icon: 'folderPhoto',
    colour: '#ff6a3d',
    wall: '#fff2d8',
    door: '#d94f2b',
    component: DeskLesson,
    locked: false,
  },

  {
    id: 'quiz',
    name: 'quick quiz',
    icon: 'star',
    colour: '#ffc53d',
    wall: '#ffeac8',
    door: '#e0a01c',
    component: QuizLesson,
    locked: false,
  },

  {
    id: 'saving',
    name: 'saving stuff',
    icon: 'save',
    colour: '#12a89b',
    wall: '#e3f4f1',
    door: '#0b8579',
    component: SavingLesson,
    locked: false,
  },

  {
    id: 'bits',
    name: 'bits + bytes',
    icon: 'chip',
    colour: '#e5407a',
    wall: '#ffe4ec',
    door: '#bd2b60',
    component: BitsLesson,
    locked: false,
  },

  {
    id: 'adding',
    name: 'adding up',
    icon: 'plus',
    colour: '#3fae52',
    wall: '#e9f7e1',
    door: '#2c8a3e',
    component: AddingLesson,
    locked: false,
  },

  {
    id: 'shapes',
    name: 'shapes',
    icon: 'shapes',
    colour: '#7a63d8',
    wall: '#ece9ff',
    door: '#5f4ab8',
    component: ShapesLesson,
    locked: false,
  },

  {
    id: 'program',
    name: 'a program',
    icon: 'chip',
    colour: '#e07a1f',
    wall: '#ffeeda',
    door: '#b85c11',
    component: ProgramLesson,
    locked: false,
  },

  {
    id: 'patterns',
    name: 'patterns',
    icon: 'shapes',
    colour: '#2f8fd8',
    wall: '#e2f0fb',
    door: '#1f6ba8',
    component: PatternsLesson,
    locked: false,
  },
]

export const unlockedLessons = () => LESSONS.filter((lesson) => !lesson.locked)

export const lessonById = (id) => LESSONS.find((lesson) => lesson.id === id)
