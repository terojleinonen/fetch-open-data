'use client';

import { useMemo, useRef, useState } from 'react';
import styles from './CharacterSearch.module.css';

type Appearance = [work: number, group: number];
type Index = {
  works: [title: string, slug: string, year: number][];
  people: [name: string, appearances: Appearance[], aliases?: [name: string, work: number][]][];
};
type Clues = Record<number, string[]>;
type Assets = { index: string; descriptions: string };
type Mode = 'person' | 'book';
type Match = { key: number; score: number; work?: number; reason?: string };
const limit = 8;
const groups = ['Main characters', 'Supporting characters', 'Characters in stories within the work', 'Other names and references'];
const roleTerms = ['main character protagonist', 'supporting character', 'story within the work', 'mention reference'];
const slug = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const normalize = (value: string) => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const ignoredClueWords = new Set(['a', 'an', 'the', 'who', 'has', 'with', 'and', 'is', 'of']);

async function readAsset<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Search data unavailable');
  return response.json();
}

export function CharacterSearch({ assets }: { assets: Assets }) {
  const input = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<Mode>('person');
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState<Index>();
  const [indexState, setIndexState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [clues, setClues] = useState<Clues>();
  const [useClues, setUseClues] = useState(false);
  const [clueState, setClueState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [selected, setSelected] = useState<number>();
  const [visible, setVisible] = useState(limit);

  async function loadIndex() {
    if (index || indexState === 'loading') return;
    setIndexState('loading');
    try {
      setIndex(await readAsset<Index>(assets.index));
      setIndexState('idle');
    } catch {
      setIndexState('error');
    }
  }

  async function toggleClues(enabled: boolean) {
    setUseClues(enabled);
    setVisible(limit);
    if (!enabled || clues || clueState === 'loading') return;
    setClueState('loading');
    try {
      setClues(await readAsset<Clues>(assets.descriptions));
      setClueState('idle');
    } catch {
      setClueState('error');
    }
  }

  const searchable = useMemo(() => {
    if (!index) return;
    const works = index.works.map(([title]) => normalize(title));
    const people = index.people.map(([name, appearances, aliases = []]) => ({
      name: normalize(name),
      aliases: aliases.map(([label, work]) => ({ label, work, name: normalize(label) })),
      appearances: appearances.map(([work, group]) => ({ work, terms: works[work] + ' ' + roleTerms[group] })),
    }));
    return { works, people };
  }, [index]);

  const term = normalize(query);
  const matches = useMemo<Match[]>(() => {
    if (term.length < 2 || !searchable || !index) return [];
    const tokens = term.split(' ');
    if (mode === 'book') return searchable.works.flatMap((title, key) =>
      tokens.every(token => title.includes(token)) ? [{ key, score: title === term ? 0 : title.startsWith(term) ? 1 : 2 }] : [],
    ).sort((a, b) => a.score - b.score || index.works[a.key][0].localeCompare(index.works[b.key][0]));

    return searchable.people.flatMap(({ name, appearances, aliases }, key) => {
      const alias = aliases.find(candidate => candidate.name === term) ?? aliases.find(candidate =>
        tokens.some(token => candidate.name.includes(token)) &&
        tokens.every(token => candidate.name.includes(token) || searchable.works[candidate.work].includes(token)),
      );
      if (alias) return [{ key, score: alias.name === term ? 0 : 2, work: alias.work, reason: 'Also known as ' + alias.label }];
      const matchingWork = appearances.find(({ terms }) => tokens.every(token => name.includes(token) || terms.includes(token)));
      const nameMatch = tokens.every(token => name.includes(token));
      if (nameMatch || matchingWork) return [{
        key, score: name === term ? 0 : name.startsWith(term) ? 1 : nameMatch ? 2 : 3,
        work: matchingWork?.work ?? appearances[0]?.work,
        reason: nameMatch ? 'Name match' : 'Work or role match',
      }];
      const clueTokens = tokens.filter(token => !ignoredClueWords.has(token));
      const facts = useClues ? clues?.[key] : undefined;
      const normalizedFacts = facts?.map(normalize);
      if (!clueTokens.length || !normalizedFacts || !clueTokens.every(token => name.includes(token) || normalizedFacts.some(fact => fact.includes(token)))) return [];
      const fact = facts?.find((_, i) => clueTokens.some(token => !name.includes(token) && normalizedFacts[i].includes(token)));
      return [{ key, score: 4, work: appearances[0]?.work, reason: fact ?? 'Sourced description match' }];
    }).sort((a, b) => a.score - b.score || index.people[a.key][0].localeCompare(index.people[b.key][0]));
  }, [term, searchable, index, mode, useClues, clues]);

  const cast = useMemo(() => {
    if (selected === undefined || !index) return;
    const entries: [string, number][][] = groups.map(() => []);
    for (const [name, appearances] of index.people) {
      for (const [work, group] of appearances) {
        if (work === selected) entries[group].push([name, group]);
      }
    }
    return entries.map(people => people.sort(([a], [b]) => a.localeCompare(b)));
  }, [index, selected]);

  function changeMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setQuery('');
    setSelected(undefined);
    setVisible(limit);
  }

  const selectedWork = selected === undefined ? undefined : index?.works[selected];
  const status = indexState === 'loading' ? 'Loading the index…'
    : indexState === 'error' ? 'The index could not be loaded.'
    : selectedWork ? `Cast opened for ${selectedWork[0]}.`
    : term.length >= 2 && index ? `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}` : '';

  return (
    <section className={styles.terminal} aria-labelledby="character-search-title">
      <h2 id="character-search-title">Character search</h2>
      <div className={styles.modes} role="group" aria-label="Search by">
        <button type="button" aria-pressed={mode === 'person'} onClick={() => changeMode('person')}>Who was it?</button>
        <button type="button" aria-pressed={mode === 'book'} onClick={() => changeMode('book')}>I remember the book</button>
      </div>
      <label htmlFor="character-search-input">{mode === 'person' ? 'Name, nickname, work or role' : 'Book or story title'}</label>
      <input id="character-search-input" ref={input} type="search" value={query} maxLength={120} autoComplete="off"
        placeholder={mode === 'person' ? 'Try Sully or Jack Shining' : 'Try Misery'}
        onChange={event => {
          const value = event.target.value;
          setQuery(value);
          setSelected(undefined);
          setVisible(limit);
          if (normalize(value).length >= 2 && indexState === 'idle') void loadIndex();
        }}
      />
      {mode === 'person' && (
        <div className={styles.clues}>
          <label><input type="checkbox" checked={useClues} onChange={event => void toggleClues(event.target.checked)} /> Include sourced appearance clues</label>
          {useClues && <p>Try a detail such as “red hair”. Coverage varies by character.</p>}
          {useClues && clueState === 'loading' && <p role="status">Loading appearance clues…</p>}
          {useClues && clueState === 'error' && <button type="button" onClick={() => void toggleClues(true)}>Retry appearance clues</button>}
        </div>
      )}
      <p className={styles.status} role="status">{status}</p>
      {indexState === 'error' && <button type="button" onClick={() => void loadIndex()}>Retry search</button>}
      {term.length >= 2 && index && !matches.length && <p>Try a shorter name, a nickname or a different spelling.</p>}

      {index && !selectedWork && matches.length > 0 && (
        <>
          <ul className={styles.results} aria-label="Search results">
            {matches.slice(0, visible).map(match => mode === 'book' ? (
              <li key={match.key}><button type="button" onClick={() => setSelected(match.key)}>
                {index.works[match.key][0]}{index.works[match.key][2] > 0 && <small>{index.works[match.key][2]}</small>}
              </button></li>
            ) : (
              <li key={match.key}>
                <a href={'/characters/' + slug(index.people[match.key][0])}>{index.people[match.key][0]}</a>
                <small>{match.work !== undefined && index.works[match.work][0] + ' · '}{match.reason}</small>
              </li>
            ))}
          </ul>
          {matches.length > visible && <button type="button" onClick={() => setVisible(visible + limit)}>Show more results</button>}
        </>
      )}

      {selectedWork && cast && (
        <section className={styles.cast} aria-labelledby="character-search-cast">
          <button type="button" onClick={() => { setSelected(undefined); input.current?.focus(); }}>Back to matching works</button>
          <h3 id="character-search-cast" tabIndex={-1} ref={heading => { heading?.focus(); }}>{selectedWork[0]}</h3>
          <a href={'/works/' + selectedWork[1]}>Open work record</a>
          {cast.every(people => !people.length) && <p>No reviewed cast entries are available yet.</p>}
          {cast.some(people => people.length > 0) && <p>Partial literary cast. Names may contain spoilers.</p>}
          {cast.map((people, group) => people.length > 0 && (
            <details key={selectedWork[1] + group} open={group === 0}>
              <summary>{groups[group]} ({people.length})</summary>
              <ul className={styles.results}>{people.map(([name]) => (
                <li key={name}><a href={'/characters/' + slug(name)}>{name}</a></li>
              ))}</ul>
            </details>
          ))}
        </section>
      )}
    </section>
  );
}
