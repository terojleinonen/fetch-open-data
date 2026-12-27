'use client';
import type {CSSProperties} from 'react';
import {usePathname} from 'next/navigation';
import {heroSceneForPath,heroImageSet} from '@/lib/hero-assets';
/** Decorative full-width artwork: CSS fetches only the active theme and viewport. */
export function HeroBackdrop(){const scene=heroSceneForPath(usePathname());if(!scene||scene==='home')return null;
 const style={'--hero-light-desktop':heroImageSet(scene,'light','desktop'),'--hero-dark-desktop':heroImageSet(scene,'dark','desktop'),'--hero-light-mobile':heroImageSet(scene,'light','mobile'),'--hero-dark-mobile':heroImageSet(scene,'dark','mobile')} as CSSProperties;
 return <div className="sk-world-hero" data-hero-scene={scene} style={style} aria-hidden="true"/>;
}
export function HeroReality(){const scene=heroSceneForPath(usePathname());if(!scene)return null;return <div className="sk-hero-reality"><span className="sk-reality-dark">DARK / THE TRUTH</span><span className="sk-reality-light">LIGHT / THE LIE</span><small>THE LIBRARIAN’S TWO REALITIES</small></div>}
