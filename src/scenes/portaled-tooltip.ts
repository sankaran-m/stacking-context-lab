import { defineScene } from './define-scene.ts'

/** A tooltip trapped and cut off inside a card, freed with a portal while staying behind Header. */
export const portaledTooltip = defineScene({
  file: 'portaled-tooltip',
  title: 'scene.portaledTooltip.title',
  introduction: {
    lead: 'scene.portaledTooltip.lead',
    detail: 'scene.portaledTooltip.detail',
  },
  solved: {
    lead: 'scene.portaledTooltip.solvedLead',
    detail: 'scene.portaledTooltip.solvedDetail',
  },
  selected: 'Tooltip',
  fit: { width: 680, height: 400 },
  isSolved: (ask) =>
    ask.isNeverCutOff('Tooltip') &&
    ask.isFrontToBack('Header', 'Tooltip', 'Card'),
  boxes: [
    {
      name: 'Header',
      color: 'blue',
      position: 'fixed',
      zIndex: 50,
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
      x: 0,
      y: 80,
      width: 320,
      height: 220,
      clip: true,
      children: [
        {
          name: 'Tooltip',
          color: 'teal',
          position: 'absolute',
          zIndex: 20,
          x: 190,
          y: -28,
          width: 240,
          height: 90,
        },
      ],
    },
  ],
})
