export const heroScenes=['home','works','characters','places','adaptations','desk','trails','multiverse','sources','timeline','antagonists'] as const;
export type HeroScene=typeof heroScenes[number];
export function heroSceneForPath(path:string):HeroScene|null{
 const routes:Record<string,HeroScene>={'/':'home','/works':'works','/timeline':'timeline','/characters':'characters','/characters/the-institute':'characters','/characters/it':'characters','/characters/the-stand':'characters','/antagonists':'antagonists','/places':'places','/adaptations':'adaptations','/library':'desk','/library/trails':'trails','/sources':'sources','/sources/catalogue':'sources','/multiverse':'multiverse','/multiverse/graph':'multiverse','/multiverse/timeline':'multiverse','/multiverse/sources':'multiverse'};
 return routes[path]||null;
}
export function heroImageSet(scene:HeroScene,theme:'light'|'dark',size:'desktop'|'mobile'){
 const base=scene==='home' ? `/art/heroes/home-campaign-v2-${theme}-${size}` : `/art/heroes/section-v2-${scene}-${theme}-${size}`;
 return `image-set(url("${base}.avif") type("image/avif"), url("${base}.webp") type("image/webp"))`;
}
