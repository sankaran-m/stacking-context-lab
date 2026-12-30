import { defineScene } from './define-scene.ts'

/** A menu that its parent cuts off, so that it only looks covered. */
export const cutOffMenu = defineScene({
  file: 'cut-off-menu',
  title: 'scene.cutOffMenu.title',
  introduction: {
    lead: 'scene.cutOffMenu.lead',
    detail: 'scene.cutOffMenu.detail',
  },
  solved: {
    lead: 'scene.cutOffMenu.solvedLead',
    detail: 'scene.cutOffMenu.solvedDetail',
  },
  selected: 'Menu',
  fit: { width: 680, height: 320 },
  display: 'flex',
  boxes: [
    {
      name: 'Panel',
      color: 'gray',
      position: 'relative',
      width: 320,
      height: 240,
      clip: true,
      children: [
        {
          name: 'Photo',
          color: 'blue',
          position: 'absolute',
          x: 150,
          y: -30,
          width: 140,
          height: 130,
        },
        {
          name: 'Menu',
          color: 'purple',
          position: 'absolute',
          zIndex: 10,
          x: 180,
          y: 130,
          width: 260,
          height: 90,
        },
      ],
    },
    { name: 'Details', color: 'green', width: 240, height: 240 },
  ],
  isSolved: ({ isFrontToBack, isNeverCutOff, isCutOffBy }) =>
    isNeverCutOff('Menu') &&
    isFrontToBack('Menu', 'Details') &&
    isFrontToBack('Menu', 'Panel') &&
    isCutOffBy('Photo', 'Panel'),
})
