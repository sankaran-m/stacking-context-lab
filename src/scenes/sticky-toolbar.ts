import { defineScene } from './define-scene.ts'

/** A toolbar that the page slides over while it scrolls. */
export const stickyToolbar = defineScene({
  file: 'sticky-toolbar',
  title: 'scene.stickyToolbar.title',
  introduction: {
    lead: 'scene.stickyToolbar.lead',
    detail: 'scene.stickyToolbar.detail',
  },
  solved: {
    lead: 'scene.stickyToolbar.solvedLead',
    detail: 'scene.stickyToolbar.solvedDetail',
  },
  selected: 'Toolbar',
  fit: { width: 680, height: 480 },
  boxes: [
    {
      name: 'Toolbar',
      color: 'blue',
      position: 'sticky',
      width: 600,
      height: 80,
    },
    {
      name: 'Article',
      color: 'gray',
      position: 'relative',
      width: 600,
      height: 480,
    },
  ],
  isSolved: ({ isFrontToBack, comesBefore, hasPosition }) =>
    isFrontToBack('Toolbar', 'Article') &&
    comesBefore('Toolbar', 'Article') &&
    hasPosition('Toolbar', 'sticky', 'fixed'),
})
