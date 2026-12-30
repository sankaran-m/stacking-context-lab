import { defineScene } from './define-scene.ts'

/** Two boxes with the same z-index, where the order in the DOM decides. */
export const drawerAndAlert = defineScene({
  file: 'drawer-and-alert',
  title: 'scene.drawerAndAlert.title',
  introduction: {
    lead: 'scene.drawerAndAlert.lead',
    detail: 'scene.drawerAndAlert.detail',
  },
  solved: {
    lead: 'scene.drawerAndAlert.solvedLead',
    detail: 'scene.drawerAndAlert.solvedDetail',
  },
  selected: 'Alert',
  fit: { width: 680, height: 480 },
  boxes: [
    {
      name: 'Toolbar',
      color: 'blue',
      position: 'fixed',
      zIndex: 10,
      x: 40,
      y: 24,
      width: 600,
      height: 80,
    },
    {
      name: 'Alert',
      color: 'pink',
      position: 'fixed',
      zIndex: 20,
      x: 160,
      y: 200,
      width: 320,
      height: 110,
    },
    {
      name: 'Drawer',
      color: 'green',
      position: 'fixed',
      zIndex: 20,
      x: 380,
      y: 24,
      width: 260,
      height: 360,
    },
    {
      name: 'Page',
      color: 'gray',
      position: 'relative',
      y: 80,
      width: 600,
      height: 320,
    },
  ],
  isSolved: ({ isFrontToBack }) =>
    isFrontToBack('Alert', 'Drawer', 'Toolbar', 'Page'),
})
