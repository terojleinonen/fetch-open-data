import type {CSSProperties} from 'react';
import {detailHeroImageSet,detailHeroInvitations,type DetailHeroScene} from '@/lib/detail-heroes';
/** Only the scene is decorative and masked. Actual record text and artwork remain independent. */
export function DetailHeroBackdrop({scene}:{scene:DetailHeroScene}) {
 const style={
  '--hero-light-desktop':detailHeroImageSet(scene,'light','desktop'),
  '--hero-dark-desktop':detailHeroImageSet(scene,'dark','desktop'),
  '--hero-light-mobile':detailHeroImageSet(scene,'light','mobile'),
  '--hero-dark-mobile':detailHeroImageSet(scene,'dark','mobile'),
 } as CSSProperties;
 return <div className="sk-world-hero detail-hero-backdrop" data-hero-scene={`detail-${scene}`} style={style} aria-hidden="true"/>;
}
export function DetailHeroInvitation({scene}:{scene:DetailHeroScene}) {
 const copy=detailHeroInvitations[scene];
 return <p className="detail-hero-invitation"><span className="sk-section-dark">{copy.dark}</span><span className="sk-section-light">{copy.light}</span></p>;
}
