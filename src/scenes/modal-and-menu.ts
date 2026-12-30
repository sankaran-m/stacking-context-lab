import { defineScene } from './define-scene.ts'

/** Two boxes that no z-index frees, for the two kinds of element in the top layer. */
export const modalAndMenu = defineScene({
  file: 'modal-and-menu',
  title: 'scene.modalAndMenu.title',
  introduction: {
    lead: 'scene.modalAndMenu.lead',
    detail: 'scene.modalAndMenu.detail',
  },
  solved: {
    lead: 'scene.modalAndMenu.solvedLead',
    detail: 'scene.modalAndMenu.solvedDetail',
  },
  selected: 'Modal',
  fit: { width: 680, height: 400 },
  boxes: [
    {
      name: 'Header',
      color: 'blue',
      position: 'fixed',
      zIndex: 10,
      x: 40,
      y: 24,
      width: 600,
      height: 80,
    },
    {
      name: 'Card',
      color: 'amber',
      position: 'relative',
      zIndex: 1,
      y: 80,
      width: 340,
      height: 240,
      clip: true,
      children: [
        {
          name: 'Modal',
          color: 'purple',
          position: 'fixed',
          zIndex: 9999,
          x: 300,
          y: 60,
          width: 260,
          height: 140,
        },
        {
          name: 'Menu',
          color: 'teal',
          position: 'absolute',
          zIndex: 9999,
          x: 180,
          y: 150,
          width: 260,
          height: 80,
        },
      ],
    },
  ],
  isSolved: ({ isFrontToBack, isNeverCutOff }) =>
    isFrontToBack('Modal', 'Header', 'Card') &&
    isFrontToBack('Menu', 'Card') &&
    isNeverCutOff('Menu'),
})
