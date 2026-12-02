import { MODO_BASE_LIMPO } from '../data/seed';

/** Sufixo " V4" nos rótulos só na edição da agência; a edição limpa fica neutra. */
export const SUFIXO_V4 = MODO_BASE_LIMPO ? '' : ' V4';
/** "da V4" na edição da agência; "da agência" na limpa. */
export const DA_AGENCIA = MODO_BASE_LIMPO ? 'da agência' : 'da V4';
