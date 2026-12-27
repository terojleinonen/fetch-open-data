export const detailHeroScenes = ['book','manuscript','collection','film','television','character','place','world','route'] as const;
export type DetailHeroScene = typeof detailHeroScenes[number];
export function detailHeroScene(kind: string, format?: string): DetailHeroScene {
  if (kind === 'adaptation') return format === 'movie' ? 'film' : 'television';
  if (kind === 'character') return 'character';
  if (kind === 'place') return 'place';
  if (format === 'collection') return 'collection';
  if (format && ['short-story','novella','poem','play','screenplay','teleplay'].includes(format)) return 'manuscript';
  return 'book';
}
export function detailHeroImageSet(scene: DetailHeroScene, theme: 'light'|'dark', size: 'desktop'|'mobile') {
  const base = `/art/heroes/detail-v1-${scene}-${theme}-${size}`;
  return `image-set(url("${base}.avif") type("image/avif"), url("${base}.webp") type("image/webp"))`;
}
export const detailHeroInvitations: Record<DetailHeroScene, {dark: string; light: string}> = {
 book: {dark:'Some pages should have stayed closed.',light:'Your next unforgettable chapter starts here.'},
 manuscript: {dark:'A few pages. A long shadow.',light:'A little reading. A wonderful discovery.'},
 collection: {dark:'Separate files. Unsettling company.',light:'A whole collection of reasons to stay a little longer.'},
 film: {dark:'Take your seat. Keep an eye on the exits.',light:'Settle in. An unforgettable screen experience awaits.'},
 television: {dark:'One episode closer to the truth.',light:'Make room for your next unmissable story.'},
 character: {dark:'A name in the file. A life between the lines.',light:'Get to know someone you will never quite forget.'},
 place: {dark:'Look through the glass. Notice what is missing.',light:'A destination with a story waiting just for you.'},
 world: {dark:'A world under observation.',light:'A remarkable world, beautifully connected.'},
 route: {dark:'Follow the evidence. Keep your place.',light:'A thoughtfully chosen journey, at your own pace.'},
};
