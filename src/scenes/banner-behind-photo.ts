import { defineScene } from './define-scene.ts'

/** A z-index that the browser ignores, because the box is static. */
export const bannerBehindPhoto = defineScene({
  file: 'banner-behind-photo',
  title: 'scene.bannerBehindPhoto.title',
  introduction: {
    lead: 'scene.bannerBehindPhoto.lead',
    detail: 'scene.bannerBehindPhoto.detail',
  },
  solved: {
    lead: 'scene.bannerBehindPhoto.solvedLead',
    detail: 'scene.bannerBehindPhoto.solvedDetail',
  },
  selected: 'Banner',
  fit: { width: 560, height: 400 },
  boxes: [
    {
      name: 'Product',
      color: 'gray',
      position: 'relative',
      width: 480,
      height: 320,
      children: [
        { name: 'Banner', color: 'pink', zIndex: 50, width: 320, height: 90 },
        {
          name: 'Photo',
          color: 'blue',
          position: 'absolute',
          x: 190,
          y: 70,
          width: 260,
          height: 220,
        },
      ],
    },
  ],
  isSolved: ({ isFrontToBack }) => isFrontToBack('Banner', 'Photo', 'Product'),
})
