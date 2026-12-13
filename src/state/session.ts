import { changeGold } from '../mechanics/gold';
import { loadLegacyPerformanceSnapshot, type PerformanceRecord } from '../story/performance/objectiveSave';
import { readRunStatistics, type RunStatistics } from './runStatistics';
import type { NightObjective } from '../story/performance/objectives';
import { removeDeadAnimals, type Injury } from '../mechanics/animalHealth';
import { normalizeAudienceSeats, type AudienceSeatId } from '../data/audienceSeats';
import { animalsById, type Growth } from '../data/animals';
import { levels, stageSize } from '../data/levels';
import { startingGold } from '../data/economy';
import type { Skill } from '../data/skills';
import { canRecruitAnimal, closeRecruitment, recruitForNight } from '../mechanics/nightProgression';
import { paths } from '../routes/paths';

export type Checkpoint = typeof paths.map | typeof paths.selection | typeof paths.performance | typeof paths.briefing | typeof paths.prep | typeof paths.result | typeof paths.merchant | typeof paths.recruit | typeof paths.final;
export interface Session {
  night: number;
  statistics?: RunStatistics;
  audienceSeed?: number;
  completedNight?: number;
  performanceRunId?: string;
  performance?: PerformanceRecord;
  nightObjectives?: Record<number, NightObjective[]>;
  recruitmentPending?: boolean;
  gold: number;
  owned: string[];
  growth?: Record<string, Growth>;
  souls?: string[];
  pendingTreatment?: string;
  pendingSacrifice?: { target: string; donor: string };
  carried: string[];
  stage: (string | null)[];
  seats: AudienceSeatId[];
  popular: Skill[];
  offers: string[];
  result: { success: boolean; income: number; actual?: true; objectiveFailure?: true } | null;
  checkpoint: Checkpoint;
  mapTutorialComplete?: boolean;
  performanceTutorialComplete?: boolean;
  injuries?: Record<string, Injury>;
  mothBurnNight?: number;
  mothBurn?: { injuries: number; lastBurnNight: number };
}

export function newSession(): Session {
  return {
    statistics: { earnedGold: 0, training: 0, healing: 0, summoning: 0, sacrifice: 0, acquired: [] },
    night: 1, audienceSeed: Math.floor(Math.random() * 4294967296), gold: startingGold, owned: [], carried: [],
    stage: Array.from({ length: stageSize }, () => null), seats: [],
    popular: [], offers: [], result: null, checkpoint: paths.briefing,
  };
}

const storageKey = 'circus-demo-v1';
const resultCheckpoints = new Set<string>([paths.result, paths.merchant, paths.recruit, paths.final]);
const checkpoints = new Set<string>([paths.map, paths.selection, paths.performance, paths.briefing, paths.prep, paths.result, paths.merchant, paths.recruit, paths.final]);

export function loadSession(): Session | null {
  try {
    let save = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Session | null;
    if (!save || !Number.isInteger(save.night) || !levels[save.night - 1] ||
      !Number.isFinite(save.gold) || !checkpoints.has(save.checkpoint) ||
      ![save.owned, save.carried, save.stage, save.seats, save.popular, save.offers].every(Array.isArray) ||
      save.stage.length !== stageSize) {
      return null;
    }
    save.seats = normalizeAudienceSeats(save.seats);
    if (save.checkpoint === paths.performance && !save.performance) {
      const legacy = loadLegacyPerformanceSnapshot(save);
      if (legacy) {
        // Seat payments made from the old Session.gold have already been deducted.
        const migrated = changeGold(save, legacy.state.income - legacy.spentIncome);
        if (migrated) save = { ...migrated, performance: { state: legacy.state, seatSpending: 0 } };
      }
    }

    // Older saves can still contain the removed animal in a roster or shop.
    save.owned = save.owned.filter(id => id !== 'gecko');
    save.carried = save.carried.filter(id => id !== 'gecko');
    save.offers = save.offers.filter(id => id !== 'gecko');
    save.stage = save.stage.map(id => id === 'gecko' ? null : id);
    const savedAnimalIds = [...save.owned, ...save.carried, ...save.offers, ...save.stage.filter(id => id !== null)];
    if (!savedAnimalIds.every(id => Object.hasOwn(animalsById, id))) {
      return null;
    }
    if (resultCheckpoints.has(save.checkpoint) &&
      (!save.result || typeof save.result.success !== 'boolean' || !Number.isFinite(save.result.income))) {
      return null;
    }
    save.completedNight ??= save.result?.success ? save.night : save.night - 1;
    const fromLegacyResult = save.checkpoint === paths.result;
    if (fromLegacyResult) {
      save.checkpoint = save.result?.success
        ? (save.night === levels.length ? paths.final : paths.merchant)
        : paths.map;
      save.recruitmentPending = save.checkpoint === paths.merchant;
    } else if (save.checkpoint === paths.map && save.recruitmentPending && save.result?.success) {
      save.checkpoint = save.night === levels.length ? paths.final : paths.merchant;
    } else if (save.checkpoint === paths.recruit || save.checkpoint === paths.merchant) {
      save.checkpoint = paths.merchant;
      save.recruitmentPending ??= true;
    }
    if (save.mothBurn) {
      const { injuries, lastBurnNight } = save.mothBurn;
      if (injuries > 0 && !save.injuries?.moth) {
        save.injuries = { ...save.injuries, moth: { state: injuries >= 2 ? 'dead' : 'injured', source: 'self-burn', night: lastBurnNight } };
      }
      save.mothBurnNight ??= lastBurnNight;
      delete save.mothBurn;
    }
    save.statistics = readRunStatistics(save);
    const cleaned = removeDeadAnimals(save);
    if (cleaned.checkpoint === paths.final && (cleaned.night !== levels.length || !cleaned.result?.success)) {
      return { ...cleaned, checkpoint: paths.map, recruitmentPending: false, offers: [] };
    }
    if (cleaned.checkpoint !== paths.merchant) return cleaned;
    if (!cleaned.result?.success) return { ...cleaned, checkpoint: paths.map, recruitmentPending: false, offers: [] };
    if (cleaned.night === levels.length) return { ...cleaned, checkpoint: paths.final, recruitmentPending: false, offers: [] };
    const offers = cleaned.offers.filter(id => canRecruitAnimal(cleaned, id));
    // Only a legacy result that has never opened the shop needs an initial draw.
    if (fromLegacyResult && !offers.length) {
      const initialOffers = recruitForNight(cleaned);
      if (!initialOffers.length) return closeRecruitment({ ...cleaned, offers: [], recruitmentPending: true });
      return { ...cleaned, offers: initialOffers, recruitmentPending: true };
    }
    return { ...cleaned, offers, recruitmentPending: true };
  } catch {
    return null;
  }
}

export function saveSession(session: Session): boolean {
  try {
    localStorage.setItem(storageKey, JSON.stringify(session));
    return true;
  } catch {
    return false;
  }
}
