import 'server-only';
import { query } from '../db';

export type Quartier = { id: number; nom: string };
export const getQuartiers = () => query<Quartier>('SELECT id, nom FROM quartiers ORDER BY nom');
