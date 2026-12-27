import { connections } from '@/lib/multiverse';

// The guided route reuses the atlas claims rather than introducing another account.
export const towerTrail = {
  id: 'insomnia-to-the-tower',
  title: 'A town. A sleepless night. A Tower.',
  note: 'Start with the town. The stranger connection can wait until you are ready.',
  steps: [
    { id: 'insomnia', title: 'Insomnia', kind: 'The book / 1994', href: '/works/insomnia', text: 'Begin with a novel set in Derry.' },
    { id: 'derry', title: 'Derry', kind: 'The place / Maine', href: '/places/derry', text: 'Follow the setting into the place record.' },
    { id: 'tower', title: 'Dark Tower', kind: 'The world / cosmology', href: '/multiverse/world/dark-tower', text: 'Cross into the atlas and inspect the evidence.' },
    { id: 'evidence', title: 'The evidence', kind: 'Source register / claim by claim', href: '/multiverse/sources#insomnia-to-the-tower', text: 'Separate a place reference from a character connection.' },
  ],
  setting: { claim: 'Insomnia is set in Derry, Maine.', source: 'StephenKing.com — Insomnia', url: 'https://stephenking.com/works/novel/insomnia.html' },
  reference: connections.find(c => c.id === 'derry-reference')!,
  character: connections.find(c => c.id === 'patrick-danville-return')!,
  referenceUrl: 'https://stephenking.com/darktower/connections/index.html',
};
