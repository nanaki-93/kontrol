export interface DateGroup<T> {
  key: string;
  label: string;
  items: T[];
}

export function groupNewsByDate<T>(
  items: T[],
  getDate: (item: T) => string | null | undefined,
  now: number,
  timeZone: string
): DateGroup<T>[] {
  const formatter = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'short', day: 'numeric' });
  const tzOffsetFormat = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });

  const formatKey = (date: Date) => {
    const parts = tzOffsetFormat.formatToParts(date);
    const year = parts.find(p => p.type === 'year')?.value;
    const month = parts.find(p => p.type === 'month')?.value;
    const day = parts.find(p => p.type === 'day')?.value;
    return `${year}-${month}-${day}`;
  };

  const todayParts = tzOffsetFormat.formatToParts(new Date(now));
  const y = parseInt(todayParts.find(p => p.type === 'year')!.value, 10);
  const m = parseInt(todayParts.find(p => p.type === 'month')!.value, 10) - 1;
  const d = parseInt(todayParts.find(p => p.type === 'day')!.value, 10);
  
  const todayUTC = new Date(Date.UTC(y, m, d));
  const yesterdayUTC = new Date(Date.UTC(y, m, d - 1));
  
  const todayKey = `${todayUTC.getUTCFullYear()}-${String(todayUTC.getUTCMonth()+1).padStart(2,'0')}-${String(todayUTC.getUTCDate()).padStart(2,'0')}`;
  const yesterdayKey = `${yesterdayUTC.getUTCFullYear()}-${String(yesterdayUTC.getUTCMonth()+1).padStart(2,'0')}-${String(yesterdayUTC.getUTCDate()).padStart(2,'0')}`;

  const tempGroups = new Map<string, { key: string; label: string; tempItems: { item: T; index: number }[] }>();

  items.forEach((item, index) => {
    const dateStr = getDate(item);
    let key = 'undated';
    let label = 'Older or undated';

    if (dateStr) {
      const ms = Date.parse(dateStr);
      if (!Number.isNaN(ms)) {
        const date = new Date(ms);
        key = formatKey(date);
        
        if (key === todayKey) {
          label = `Today · ${formatter.format(date)}`;
        } else if (key === yesterdayKey) {
          label = `Yesterday · ${formatter.format(date)}`;
        } else {
          label = formatter.format(date);
        }
      }
    }

    if (!tempGroups.has(key)) {
      tempGroups.set(key, { key, label, tempItems: [] });
    }
    tempGroups.get(key)!.tempItems.push({ item, index });
  });

  const sortedKeys = [...tempGroups.keys()].sort((a, b) => {
    if (a === 'undated') return 1;
    if (b === 'undated') return -1;
    return b.localeCompare(a);
  });

  return sortedKeys.map(key => {
    const group = tempGroups.get(key)!;
    group.tempItems.sort((a, b) => {
      const dateA = getDate(a.item);
      const dateB = getDate(b.item);
      const msA = dateA ? Date.parse(dateA) : NaN;
      const msB = dateB ? Date.parse(dateB) : NaN;
      
      const aValid = !Number.isNaN(msA);
      const bValid = !Number.isNaN(msB);
      
      if (aValid && bValid && msA !== msB) {
        return msB - msA;
      }
      if (aValid && !bValid) return -1;
      if (!aValid && bValid) return 1;
      
      return a.index - b.index;
    });
    return { key, label: group.label, items: group.tempItems.map(x => x.item) };
  });
}
