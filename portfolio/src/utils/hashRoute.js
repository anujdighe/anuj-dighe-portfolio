import { CASE_STUDIES, EXPERIMENTS_ITEMS, WORK_ITEMS } from '../data/portfolioData';

const VALID_WORK_IDS = new Set(
  WORK_ITEMS.filter((item) => !item.openDemo && CASE_STUDIES[item.id]).map((item) => item.id)
);
const VALID_EXPERIMENT_IDS = new Set(
  EXPERIMENTS_ITEMS.filter((item) => CASE_STUDIES[item.id]).map((item) => item.id)
);

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return '';
  }
}

export function parseRouteHash(rawHash = '') {
  const hash = (rawHash || '').trim();
  if (!hash || hash === '#') return null;
  if (hash === '#about') return { view: 'about', caseId: null, experimentId: null };
  if (hash === '#experiments') return { view: 'experiments', caseId: null, experimentId: null };
  if (hash === '#resume') return { view: 'home', caseId: 'resume', experimentId: null };

  if (hash.startsWith('#work/')) {
    const id = safeDecode(hash.slice('#work/'.length));
    if (VALID_WORK_IDS.has(id)) {
      return { view: 'home', caseId: id, experimentId: null };
    }
    return null;
  }

  if (hash.startsWith('#experiments/')) {
    const id = safeDecode(hash.slice('#experiments/'.length));
    if (VALID_EXPERIMENT_IDS.has(id)) {
      return { view: 'experiments', caseId: null, experimentId: id };
    }
    return null;
  }

  return null;
}

export function routeToHash({ view = 'home', caseId = null, experimentId = null }) {
  if (caseId === 'resume') return '#resume';
  if (caseId && VALID_WORK_IDS.has(caseId)) return `#work/${encodeURIComponent(caseId)}`;
  if (experimentId && VALID_EXPERIMENT_IDS.has(experimentId)) {
    return `#experiments/${encodeURIComponent(experimentId)}`;
  }
  if (view === 'about') return '#about';
  if (view === 'experiments') return '#experiments';
  return '';
}

export function syncUrlHash(nextHash, mode = 'push') {
  const { pathname, search, hash } = window.location;
  const normalized = nextHash || '';
  if ((hash || '') === normalized) return;
  const target = `${pathname}${search}${normalized}`;
  if (mode === 'replace') window.history.replaceState(null, '', target);
  else window.history.pushState(null, '', target);
}
