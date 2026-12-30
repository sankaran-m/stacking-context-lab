import { defineScene } from './define-scene.ts'

/** An effect on a row that also makes it a stacking context. */
export const datePickerInRow = defineScene({
  file: 'date-picker-in-row',
  title: 'scene.datePickerInRow.title',
  introduction: {
    lead: 'scene.datePickerInRow.lead',
    detail: 'scene.datePickerInRow.detail',
  },
  solved: {
    lead: 'scene.datePickerInRow.solvedLead',
    detail: 'scene.datePickerInRow.solvedDetail',
  },
  selected: 'Date picker',
  fit: { width: 560, height: 340 },
  boxes: [
    // Static, because a positioned row would grow around Date picker.
    {
      name: 'Row 1',
      color: 'gray',
      width: 480,
      height: 90,
      options: ['opacity'],
      children: [
        {
          name: 'Date picker',
          color: 'purple',
          position: 'absolute',
          zIndex: 10,
          x: 280,
          y: 100,
          width: 210,
          height: 190,
        },
      ],
    },
    {
      name: 'Row 2',
      color: 'gray',
      width: 480,
      height: 90,
      options: ['opacity'],
    },
  ],
  isSolved: ({ isFrontToBack }) => isFrontToBack('Date picker', 'Row 2'),
})
