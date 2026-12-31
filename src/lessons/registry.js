/**
 * The whole town, in street order.
 *
 * A lesson is one entry here plus one component file: id, the name on the
 * house, an icon, the colours the house is painted in, the component, and
 * whether it is locked. Nothing else in the app knows about houses.
 */

export const LESSONS = [

]

export const unlockedLessons = () => LESSONS.filter((lesson) => !lesson.locked)

export const lessonById = (id) => LESSONS.find((lesson) => lesson.id === id)
