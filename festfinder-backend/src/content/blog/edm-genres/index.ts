/**
 * The EDM genre guides (owner, 2026-10-20, from the "EDM Genre Knowledge Base" handoff): a guide to
 * EDM itself and its nine main genres under it, then (2026-12-23) one for each branch of the EDM
 * tree that had none of its own (lib/branches.ts: downtempo, retro, global bass, breaks, future bass,
 * UK garage, hardcore, house), keyed `edm-genres/<branch>`. All in Vietnamese and English, each with quick facts, five
 * artists, five tracks checked through YouTube's oEmbed, sub-genres, a comparison, questions and
 * answers, and the sources it rests on.
 */
import type { BlogPack, PackPost } from '../../../services/blog-content.ts';
import { bassHouse } from './bass-house.ts';
import { bounce } from './bounce.ts';
import { breaks } from './breaks.ts';
import { downtempo } from './downtempo.ts';
import { drumAndBass } from './drum-and-bass.ts';
import { dubstep } from './dubstep.ts';
import { edm } from './edm.ts';
import { futureBass } from './future-bass.ts';
import { globalBass } from './global-bass.ts';
import { hardcore } from './hardcore.ts';
import { hardstyle } from './hardstyle.ts';
import { house } from './house.ts';
import { mainstageEdm } from './mainstage-edm.ts';
import { psytrance } from './psytrance.ts';
import { retro } from './retro.ts';
import { techno } from './techno.ts';
import { trance } from './trance.ts';
import { ukGarage } from './uk-garage.ts';

const under = (p: PackPost): PackPost => ({ ...p, parent: edm.key });

export const edmGenres: BlogPack = {
  pack: 'edm-genres',
  byline: 'FeestFinder',
  posts: [edm, ...[
    techno, trance, psytrance, hardstyle, dubstep, drumAndBass, bassHouse, mainstageEdm, bounce,
    downtempo, retro, globalBass, breaks, futureBass, ukGarage, hardcore, house,
  ].map(under)],
};
