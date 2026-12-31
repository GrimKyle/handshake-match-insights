import { skills, month, windowLabel, type Skill, type Job } from './catalog.ts';

export const eligibilityKeys = ['degree', 'year', 'location', 'authorization'] as const;

export type CheckKey = typeof eligibilityKeys[number];

export type Status = 'match' | 'check' | 'outside';

export type Level = 'demonstrated' | 'listed' | 'related' | 'missing';

export type Signals = {
  levels: Partial<Record<Skill, Level>>;
  graduation: number | null;
  checks: Record<CheckKey, Status>;
  quality: boolean[];
};

export type Check = {
  name: string;
  status: Status;
  detail: string;
};

export const qualityLabels = [
  ['Clear sections', 'Separate education from work or projects with descriptive headings.'],
  ['Specific actions', 'Start two or more lines with what you built, tested or changed.'],
  ['Measurable scope', 'Include a real measurement such as users served, requests handled or tests written.'],
  ['Skills in context', 'Show how you applied at least two skills from this role in a project or job.']
];

export function evaluate(job: Job, inputs: Signals) {
  const rows = job.weights.map(([id, weight]) => {
    const level = inputs.levels[id] ?? 'missing';
    const points = level === 'demonstrated' ? weight : level === 'missing' ? 0 : weight / 2;
    return {
      id,
      name: skills[id][0],
      tip: skills[id][1],
      level,
      weight,
      points
    };
  });
  const score = rows.reduce((sum, item) => sum + item.points, 0);
  const strong = rows.filter(x => x.level === 'demonstrated');
  const gaps = rows.filter(x => x.points < x.weight).sort((a, b) => b.weight - b.points - (a.weight - a.points));
  const {
    graduation: g,
    checks: c
  } = inputs;
  const checks: Check[] = [{
    name: 'Graduation date',
    status: g === null ? 'check' : g < job.graduation[0] || g > job.graduation[1] ? 'outside' : 'match',
    detail: (g ? 'Résumé: ' + month(g) + '. ' : 'No single graduation date found. ') + 'Job window: ' + windowLabel(job) + '.'
  }, {
    name: 'Field of study',
    status: c.degree,
    detail: 'Requested: ' + job.fields.join(', ') + ' or a related field.'
  }, {
    name: 'Work location',
    status: c.location,
    detail: job.mode + ' · ' + job.place + '. Confirm that this arrangement works for you.'
  }];
  if (job.year) checks.push({
    name: 'Class standing',
    status: c.year,
    detail: job.year.join(' or ') + ' at the time of the internship.'
  });
  if (job.workAuth) checks.push({
    name: 'Work authorization',
    status: c.authorization,
    detail: 'This example role requests US work authorization. Only explicit statements are checked.'
  });
  const quality = qualityLabels.map(([label, tip], i) => ({
    label,
    tip,
    pass: inputs.quality[i]
  }));
  const count = quality.filter(q => q.pass).length;
  return {
    score,
    rows,
    strong,
    gaps,
    checks,
    quality,
    count
  };
}

export type Report = ReturnType<typeof evaluate>;
