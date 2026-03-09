import { Brand } from '../../types/nozzle.js';
import { hardiNozzles } from './hardi.js';
import { hyproNozzles } from './hypro.js';
import { jactoNozzles } from './jacto.js';
import { lechlerNozzles } from './lechler.js';
import { teejetNozzles } from './teejet.js';

export const nozzleCatalogByBrand = {
  [Brand.GENERIC]: [],
  [Brand.JACTO]: jactoNozzles,
  [Brand.TEEJET]: teejetNozzles,
  [Brand.HYPRO]: hyproNozzles,
  [Brand.LECHLER]: lechlerNozzles,
  [Brand.HARDI]: hardiNozzles,
  [Brand.OTHER]: [],
};

export function getCatalogByBrand(brand) {
  return nozzleCatalogByBrand[brand] ?? [];
}
