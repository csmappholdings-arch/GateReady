import { BagMaterial, BagType, TravelType } from '../types/travel';

export const PENDING_TOOL_SAVE_STORAGE_KEY = 'gateready_pending_tool_save_v1';
const PENDING_TOOL_SAVE_TTL_MS = 24 * 60 * 60 * 1000;

export type FreeToolId =
  | 'one_bag'
  | 'entry_requirements'
  | 'cash_or_card'
  | 'fee_calculator'
  | 'liquids_checker';

export interface PendingToolBagInput {
  type: BagType;
  label: string;
  material?: BagMaterial;
  emptyBagWeightLbs?: number;
}

export interface PendingToolBagProfile {
  name: string;
  type: BagType;
  material: BagMaterial;
  emptyBagWeightLbs: number;
  lengthInches: number;
  widthInches: number;
  heightInches: number;
}

export interface PendingToolSave {
  tool: FreeToolId;
  mode?: TravelType;
  carrier?: string;
  fareFamily?: string;
  destination?: string;
  arrivalDate?: string;
  bags?: PendingToolBagInput[];
  bagProfile?: PendingToolBagProfile;
  createdAt: number;
}

export function savePendingToolSave(payload: Omit<PendingToolSave, 'createdAt'>): void {
  if (typeof window === 'undefined') return;
  const record: PendingToolSave = {
    ...payload,
    createdAt: Date.now()
  };
  const serialized = JSON.stringify(record);
  try {
    window.sessionStorage.setItem(PENDING_TOOL_SAVE_STORAGE_KEY, serialized);
  } catch {}
  try {
    window.localStorage.setItem(PENDING_TOOL_SAVE_STORAGE_KEY, serialized);
  } catch {}
}

export function readPendingToolSave(): PendingToolSave | null {
  if (typeof window === 'undefined') return null;
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(PENDING_TOOL_SAVE_STORAGE_KEY);
  } catch {}
  if (!raw) {
    try {
      raw = window.localStorage.getItem(PENDING_TOOL_SAVE_STORAGE_KEY);
    } catch {}
  }
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PendingToolSave;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.createdAt !== 'number') {
      clearPendingToolSave();
      return null;
    }
    if (Date.now() - parsed.createdAt > PENDING_TOOL_SAVE_TTL_MS) {
      clearPendingToolSave();
      return null;
    }
    return parsed;
  } catch {
    clearPendingToolSave();
    return null;
  }
}

export function clearPendingToolSave(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(PENDING_TOOL_SAVE_STORAGE_KEY);
  } catch {}
  try {
    window.localStorage.removeItem(PENDING_TOOL_SAVE_STORAGE_KEY);
  } catch {}
}
