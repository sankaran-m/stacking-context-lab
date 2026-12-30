import { defineScene } from './define-scene.ts'

/** A caption that a photo covers, although neither of them has a z-index. */
export const photoAndCaption = defineScene({
  file: 'photo-and-caption',
  title: 'scene.photoAndCaption.title',
  introduction: {
    lead: 'scene.photoAndCaption.lead',
    detail: 'scene.photoAndCaption.detail',
  },
  solved: {
    lead: 'scene.photoAndCaption.solvedLead',
    detail: 'scene.photoAndCaption.solvedDetail',
  },
  selected: 'Caption',
  fit: { width: 560, height: 420 },
  boxes: [
    {
      name: 'Post',
      color: 'gray',
      position: 'relative',
      width: 480,
      height: 340,
      children: [
        {
          name: 'Caption',
          color: 'amber',
          position: 'absolute',
          x: 170,
          y: 210,
          width: 240,
          height: 100,
        },
        {
          name: 'Photo',
          color: 'blue',
          position: 'relative',
          width: 340,
          height: 220,
        },
        {
          name: 'Menu',
          color: 'purple',
          position: 'absolute',
          x: 300,
          y: 60,
          width: 150,
          height: 180,
        },
      ],
    },
  ],
  isSolved: ({ isFrontToBack }) =>
    isFrontToBack('Menu', 'Caption', 'Photo', 'Post'),
})
