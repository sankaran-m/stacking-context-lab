import { defineScene } from './define-scene.ts'

/** A negative z-index that puts a box behind its own parent. */
export const hiddenRibbon = defineScene({
  file: 'hidden-ribbon',
  title: 'scene.hiddenRibbon.title',
  introduction: {
    lead: 'scene.hiddenRibbon.lead',
    detail: 'scene.hiddenRibbon.detail',
  },
  solved: {
    lead: 'scene.hiddenRibbon.solvedLead',
    detail: 'scene.hiddenRibbon.solvedDetail',
  },
  selected: 'Ribbon',
  fit: { width: 560, height: 340 },
  boxes: [
    {
      name: 'Quote',
      color: 'gray',
      position: 'relative',
      width: 480,
      height: 260,
      children: [
        {
          name: 'Ribbon',
          color: 'pink',
          position: 'absolute',
          zIndex: -1,
          x: 300,
          y: 20,
          width: 130,
          height: 210,
        },
        { name: 'Text', color: 'blue', width: 370, height: 120 },
      ],
    },
  ],
  isSolved: ({ isFrontToBack }) => isFrontToBack('Text', 'Ribbon', 'Quote'),
})
