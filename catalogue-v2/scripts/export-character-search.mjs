import { createHash, randomUUID } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';

const slug = value => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const directory = new URL('../../public/character-search/', import.meta.url);
const manifest = new URL('../public/character-search.json', import.meta.url);

export async function exportCharacterSearch(snapshot) {
  const works = snapshot.works.map(work => [work.title, slug(work.title), work.year || 0]);
  const workPositions = new Map(snapshot.works.map((work, index) => [work.id, index]));
  const roles = new Map(snapshot.roles.map(role => [role.character_id + '|' + role.work_id, role]));
  const links = new Map();
  for (const { characterId, workId, spoiler } of snapshot.appearances) {
    const position = workPositions.get(workId);
    if (spoiler || position === undefined) continue;
    const role = roles.get(characterId + '|' + workId);
    const group = role?.narrative_layer === 'embedded-story' ? 2
      : role?.narrative_layer === 'mention-only' ? 3
      : role?.role === 'primary' ? 0 : role?.role === 'supporting' ? 1 : 3;
    if (!links.has(characterId)) links.set(characterId, []);
    links.get(characterId).push([position, group]);
  }
  const people = snapshot.characters.map(character => {
    const aliases = (snapshot.characterClaims.characters[character.id]?.claims || [])
      .filter(claim => claim.predicate === 'characterAlias' && !claim.spoiler && workPositions.has(claim.workId))
      .map(claim => [claim.value, workPositions.get(claim.workId)]);
    const entry = [character.name, links.get(character.id) || []];
    if (aliases.length) entry.push(aliases);
    return entry;
  });
  const clues = {};
  for (const [index, character] of snapshot.characters.entries()) {
    const facts = snapshot.dossiers.characterFacts[slug(character.name)] || [];
    const text = [...new Set(facts.filter(fact => !fact.spoiler).map(fact => fact.text))];
    if (text.length) clues[index] = text;
  }

  await mkdir(directory, { recursive: true });
  async function asset(prefix, data) {
    const body = JSON.stringify(data);
    const hash = createHash('sha256').update(body).digest('hex').slice(0, 20);
    const filename = prefix + '-' + hash + '.json';
    const temporary = new URL('.' + randomUUID() + '.tmp', directory);
    await writeFile(temporary, body);
    await rename(temporary, new URL(filename, directory));
    return '/character-search/' + filename;
  }
  const [index, descriptions] = await Promise.all([
    asset('index', { works, people }), asset('clues', clues),
  ]);
  const temporary = new URL('character-search.tmp', manifest);
  await writeFile(temporary, JSON.stringify({ index, descriptions }));
  await rename(temporary, manifest);
}
