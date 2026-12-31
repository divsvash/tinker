import { DeskLesson } from './desk/DeskLesson.jsx'
import { QuizLesson } from './quiz/QuizLesson.jsx'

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

]

export const unlockedLessons = () => LESSONS.filter((lesson) => !lesson.locked)

export const lessonById = (id) => LESSONS.find((lesson) => lesson.id === id)
