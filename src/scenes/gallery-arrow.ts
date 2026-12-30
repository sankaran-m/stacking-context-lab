import { defineScene } from './define-scene.ts'

/** Numbers inside a gallery that compete with the rest of the page. */
export const galleryArrow = defineScene({
  file: 'gallery-arrow',
  title: 'scene.galleryArrow.title',
  introduction: {
    lead: 'scene.galleryArrow.lead',
    detail: 'scene.galleryArrow.detail',
  },
  solved: {
    lead: 'scene.galleryArrow.solvedLead',
    detail: 'scene.galleryArrow.solvedDetail',
  },
  selected: 'Toolbar',
  fit: { width: 680, height: 420 },
  boxes: [
    {
      name: 'Toolbar',
      color: 'blue',
      position: 'fixed',
      zIndex: 1,
      x: 200,
      y: 24,
      width: 440,
      height: 80,
    },
    {
      name: 'Menu',
      color: 'purple',
      position: 'fixed',
      zIndex: 2,
      x: 450,
      y: 70,
      width: 170,
      height: 170,
    },
    {
      name: 'Gallery',
      color: 'green',
      position: 'relative',
      y: 20,
      width: 600,
      height: 320,
      children: [
        {
          name: 'Photo',
          color: 'gray',
          position: 'absolute',
          zIndex: 1,
          x: 30,
          y: 80,
          width: 340,
          height: 210,
        },
        {
          name: 'Arrow',
          color: 'amber',
          position: 'absolute',
          zIndex: 2,
          x: 220,
          y: 10,
          width: 120,
          height: 110,
        },
      ],
    },
  ],
  isSolved: ({ isFrontToBack }) =>
    isFrontToBack('Menu', 'Toolbar', 'Arrow', 'Photo'),
})
