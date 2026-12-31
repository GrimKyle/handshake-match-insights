import { suggest } from './rewrite.ts';
import { type Job, type Skill } from '../../shared/catalog.ts';
import type { Signals, Level, Status } from '../../shared/score.ts';

// Direct terms earn credit, while conceptually similar work is marked for review.
// Related evidence can never receive the same credit as an explicit example.
const direct: Record<Skill, RegExp> = {
  python: /\b(?:python[23]?|flask|django|fastapi)\b/i,
  api: /\b(?:rest(?:ful)? (?:web )?(?:apis?|endpoints?|services?)|restful)\b/i,
  sql: /\b(?:sql|sqlite|postgres(?:ql)?|mysql|mariadb|t-sql)\b/i,
  react: /\breact(?:\.js|js)?\b/i,
  typescript: /\btypescript\b/i,
  team: /\b(?:team(?:s|work|mates?)?|collaborat\w*|paired with|partnered with|cross.functional)\b/i,
  git: /\b(?:git|github|gitlab)\b/i,
  testing: /\b(?:(?:unit|integration|automated|end.to.end|regression) test\w*|pytest|jest|vitest|playwright|cypress)\b/i,
  ml: /\b(?:machine learning|ml|xgboost|scikit.learn|pytorch|tensorflow|random forest)\b/i,
  charts: /\b(?:visuali[sz]\w*|charts?|dashboards?|tableau|power bi|matplotlib)\b/i,
  stats: /\b(?:statistics|statistical|a\/b test\w*|regression analysis|confidence intervals?|hypothesis test\w*)\b/i,
  pandas: /\bpandas\b/i,
  figma: /\bfigma\b/i,
  research: /\b(?:user research|user interviews?|usability (?:tests?|testing)|ux research)\b/i,
  design: /\b(?:prototyp\w*|wireframes?)\b/i,
  a11y: /\b(?:accessibility|screen readers?|keyboard navigation|wcag|a11y)\b/i
};

// A small, auditable semantic model: compare binary concept vectors with cosine
// similarity. Repeated tokens never add credit. Only close candidates qualify.
const concepts: Partial<Record<Skill, RegExp[]>> = {
  api: [/\b(get|post|put|delete|http)\b/i, /\b(?:endpoints?|routes?|requests?)\b/i, /\b(?:json|servers?|responses?)\b/i],
  sql: [/\b(?:tables?|records?|data)\b/i, /\b(?:queries|schema|joins?)\b/i, /\b(?:relational|database|foreign keys?)\b/i],
  git: [/\b(?:branches|branch|commits?)\b/i, /\b(?:pull requests?|merg\w+)\b/i, /\b(?:version control|repos?\w*)\b/i],
  testing: [/\b(?:tests?|test cases)\b/i, /\b(?:coverage|assertions?|mock\w*)\b/i, /\b(?:ci|continuous integration|pipeline)\b/i],
  team: [/\b(?:designers?|engineers?|students?)\b/i, /\b(?:worked with|coordinated|worked alongside)\b/i, /\b(?:group|pair|together)\b/i],
  ml: [/\b(?:trained|training|fit)\b/i, /\b(?:classifier|model|prediction)\b/i, /\b(?:validation|accuracy)\b/i],
  research: [/\b(?:interviews?|interviewed|feedback)\b/i, /\b(?:users?|participants?)\b/i, /\b(?:research|findings|insights)\b/i]
};
const action = /\b(?:built|created|build|create|wrote|developed|develop|designed|designing|implemented|deployed|launched|maintained|managed|optimized|trained|tested|improved|reduced|automated|collaborated|reviewed|partnered|integrated|evaluated|conducted|worked|led|shipped|analyzed|prototyped|supported|contributed|used|using|debugged|delivered|increased|processed|engineered|programmed|added|covered|queried|coordinated|configured|visualized|paired)\b/i;
const quantitative = /(?:\b\d[\d,.]*\s*(?:%|\+|ms\b|seconds?\b|[kKmM]?\s*(?:students?|tickets?|users?|customers?|tests?|events?|people|records?|rows?|requests?|departments?|listings?|volunteers?|components?|clients?|projects?|pages?|hours?|teams?|courses?)\b))/;
const negative = /\b(?:no experience|no knowledge|no background|zero experience|not familiar|not proficient|never (?:used|built|worked)|haven't|without|unfamiliar with|not experienced|no prior|do not know|not used|no\b|lack(?:ing)?|planning to|intend to|want to learn|interested in learning)\b/i;

export function linesOf(text: string) {
  return text.split(/\r?\n/).map((raw, index) => ({
    raw,
    index,
    line: raw.replace(/^[\s•▪●*-]+/, '').trim()
  })).filter(x => x.line);
}

export function graduation(text: string): number | null {
  const dates = new Set<number>();
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const terms: Record<string, number> = {
    spring: 5,
    summer: 7,
    fall: 10,
    autumn: 10,
    winter: 12
  };
  const lines = linesOf(text);
  for (const [i, {
    line
  }] of lines.entries()) {
    if (!/\b(?:expect(?:ed)?|grad(?:uation|uating|uate)?|completion|class of)\b/i.test(line)) continue;
    const segment = line.replace(/^.*?\b(?:expected|graduation|graduating|grad|completion|class of)\b/i, '');
    const date = segment.trim().replace(/^[:|\s-]+/, '') || lines[i + 1]?.line || '';
    const re = /\b(jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*|aug\w*|sep\w*|oct\w*|nov\w*|dec\w*|spring|summer|fall|autumn|winter|0?[1-9]|1[0-2])[.,/\s-]+(20\d\d)\b/gi;
    for (const m of date.matchAll(re)) {
      const k = m[1].toLowerCase();
      const n = terms[k] || Number(k) || months.indexOf(k.slice(0, 3)) + 1;
      dates.add(Number(m[2]) * 100 + n);
    }
  }
  return dates.size === 1 ? [...dates][0] : null;
}

export function extract(job: Job, text: string) {
  const lines = linesOf(text);
  const evidence: Partial<Record<Skill, string>> = {};
  const levels: Signals['levels'] = {};
  for (const [id] of job.weights) {
    let best = 0;
    levels[id] = 'missing';
    for (const {
      line
    } of lines) {
      if (negative.test(line)) continue;
      const tokens = concepts[id];
      const similarity = tokens ? Math.sqrt(tokens.filter(c => c.test(line)).length / tokens.length) : 0;
      const exact = direct[id].test(line);
      if (!exact && similarity < .8) continue;
      const context = action.test(line) && line.split(/\s+/).length >= 4 && !/^(?:skills|technologies)\s*:/i.test(line);
      const level: Level = !exact ? 'related' : context ? 'demonstrated' : 'listed';
      const rank = {
        demonstrated: 6,
        listed: 4,
        related: 2
      }[level] + Number(quantitative.test(line));
      if (rank > best) {
        levels[id] = level;
        evidence[id] = line.slice(0, 360);
        best = rank;
      }
    }
  }
  // Absence isn't a disqualification. Never infer location or authorization from a name.
  const degree = lines.some(({
    line
  }) => !negative.test(line) && job.fields.some(f => f === 'Design' ? /\bdesign\b/i.test(line) && /degree|bachelor|studying|b\.?a|b\.?s|college|university|institute/i.test(line) : line.toLowerCase().includes(f.toLowerCase())));
  const standing = lines.find(({
    line
  }) => /\b(?:freshman|sophomore|junior|senior)\b/i.test(line) && !/(?:engineer|developer|assistant|manager|designer)\b/i.test(line));
  const year: Status = standing && job.year ? job.year.some(y => standing.line.toLowerCase().includes(y.toLowerCase())) ? 'match' : 'outside' : 'check';
  const location = lines.some(({
    line
  }) => !/\b(?:not|unavailable|unable|no)\b/i.test(line) && /(?:available|relocat|open to|willing)/i.test(line) && (job.mode === 'Remote' ? /remote/i.test(line) : line.toLowerCase().includes(job.place.split(',')[0].toLowerCase()) && !/remote only/i.test(line)));
  const signals: Signals = {
    graduation: graduation(text),
    levels,
    checks: {
      degree: degree ? 'match' : 'check',
      year,
      location: location ? 'match' : 'check',
      authorization: /^(?:i am )?(?:authorized to work in the (?:u\.?s\.?|united states)|us work authorization:\s*yes)\s*\.?$/im.test(text) ? 'match' : 'check'
    },
    quality: [/education/i.test(text) && /(projects|experience|employment)/i.test(text), lines.filter(({
      line
    }) => action.exec(line)?.index === 0).length >= 2, lines.some(({
      line
    }) => quantitative.test(line) && action.test(line)), Object.values(levels).filter(v => v === 'demonstrated').length >= 2]
  };
  return {
    signals,
    evidence
  };
}

// Keep draft edits conservative. A person must review each change before it is applied.

export function alternatives(text: string) {
  const candidates = linesOf(text).filter(({
    raw,
    line
  }) => line.length >= 18 && !/\||^skills:|graduation|expected|^[^ ]+@/i.test(line) && (/^[•●▪*-]/.test(raw.trim()) || action.test(line) || /^(helped|responsible|assisted|worked)/i.test(line)));
  return candidates.map(({
    raw,
    line,
    index
  }) => {
    const draft = suggest(line);
    return {
      line,
      index,
      raw,
      draft
    };
  }).sort((a, b) => Number(a.draft.includes('[')) - Number(b.draft.includes('[')));
}
