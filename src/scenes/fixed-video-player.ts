import { defineScene } from './define-scene.ts'

/** A fixed box that scrolls away, because its parent has a transform. */
export const fixedVideoPlayer = defineScene({
  file: 'fixed-video-player',
  title: 'scene.fixedVideoPlayer.title',
  introduction: {
    lead: 'scene.fixedVideoPlayer.lead',
    detail: 'scene.fixedVideoPlayer.detail',
  },
  solved: {
    lead: 'scene.fixedVideoPlayer.solvedLead',
    detail: 'scene.fixedVideoPlayer.solvedDetail',
  },
  selected: 'Player',
  fit: { width: 680, height: 480 },
  boxes: [
    {
      name: 'Article',
      color: 'gray',
      position: 'relative',
      width: 600,
      height: 300,
      options: ['transform'],
      children: [
        {
          name: 'Player',
          color: 'teal',
          position: 'fixed',
          zIndex: 10,
          x: 330,
          y: 110,
          width: 240,
          height: 160,
        },
      ],
    },
    { name: 'Comments', color: 'gray', width: 600, height: 480 },
  ],
  isSolved: ({ isFrontToBack, isFixedToViewport }) =>
    isFixedToViewport('Player') && isFrontToBack('Player', 'Article'),
})
