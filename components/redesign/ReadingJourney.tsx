'use client';
import {useEffect,useState} from 'react';
import {guidedRoutes} from '@/lib/guided-routes';
import {readingJourneyKey,readReadingJourney,type ReadingJourney} from '@/lib/reading-journey';
const eventName='reading-journey-changed';
export function RememberJourney({routeId,step}:{routeId:string;step:number}){
 useEffect(()=>{const journey=readReadingJourney(JSON.stringify({routeId,step}),guidedRoutes);if(!journey)return;try{localStorage.setItem(readingJourneyKey,JSON.stringify(journey));window.dispatchEvent(new Event(eventName))}catch{/* The route still works without browser storage. */}},[routeId,step]);return null;
}
export function useReadingJourney(){const [journey,setJourney]=useState<ReadingJourney|null>(null);const [ready,setReady]=useState(false);const [available,setAvailable]=useState(true);
 useEffect(()=>{function sync(){try{setJourney(readReadingJourney(localStorage.getItem(readingJourneyKey),guidedRoutes));setAvailable(true)}catch{setAvailable(false)}setReady(true)}sync();window.addEventListener('storage',sync);window.addEventListener(eventName,sync);return()=>{window.removeEventListener('storage',sync);window.removeEventListener(eventName,sync)}},[]);
 function forget(){try{localStorage.removeItem(readingJourneyKey);setJourney(null);window.dispatchEvent(new Event(eventName))}catch{setAvailable(false)}}
 return {journey,ready,available,forget};
}
