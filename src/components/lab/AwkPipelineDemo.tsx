import React, { useMemo, useState } from 'react';
import { useResolvedTheme } from '../../context/ThemeContext';
import { soundFX } from '../../utils/sound';

interface SampleRow {
  f1: string;
  f2: string;
  f3: string;
  f4: number;
  f5: string;
}

const SAMPLE_ROWS: SampleRow[] = [
  { f1: 'PR-104', f2: 'parser.c', f3: 'heetwave16', f4: 184, f5: 'MERGED' },
  { f1: 'PR-109', f2: 'field_split.c', f3: 'heetwave16', f4: 96, f5: 'MERGED' },
  { f1: 'PR-112', f2: 'regex_fs.c', f3: 'maintainer', f4: 245, f5: 'OPEN' },
  { f1: 'PR-118', f2: 'tests/fs.awk', f3: 'heetwave16', f4: 142, f5: 'MERGED' },
  { f1: 'PR-121', f2: 'num_coerce.c', f3: 'contrib', f4: 64, f5: 'DRAFT' },
  { f1: 'PR-126', f2: 'record_sep.c', f3: 'heetwave16', f4: 210, f5: 'MERGED' },
];

const COLUMNS = [
  { token: '$1', label: 'ID' },
  { token: '$2', label: 'FILE' },
  { token: '$3', label: 'AUTHOR' },
  { token: '$4', label: 'DIFF_LOC' },
  { token: '$5', label: 'STATUS' },
] as const;

interface Preset {
  id: string;
  label: string;
  tokens: string[];
  predicate: (r: SampleRow) => boolean;
  output: (r: SampleRow) => string;
  summary?: (rows: SampleRow[]) => string;
}

const PRESETS: Preset[] = [
  {
    id: 'merged-large',
    label: 'Large Merged PRs',
    tokens: ['awk', "'", '$4', '>', '120', '&&', '$5', '==', '"MERGED"', '{print', '$1,', '$2,', '$4', "}'"],
    predicate: (r) => r.f4 > 120 && r.f5 === 'MERGED',
    output: (r) => `${r.f1}  ${r.f2}  +${r.f4}`,
  },
  {
    id: 'author-filter',
    label: 'Author Diff Sum',
    tokens: ['awk', "'", '$3', '==', '"heetwave16"', '{sum +=', '$4', '; print', '$1,', '$2', '} END {print "TOTAL:", sum}', "'"],
    predicate: (r) => r.f3 === 'heetwave16',
    output: (r) => `${r.f1}  ${r.f2}`,
    summary: (rows) => `TOTAL: +${rows.reduce((acc, r) => acc + r.f4, 0)} LOC`,
  },
  {
    id: 'all-status',
    label: 'Status Projection',
    tokens: ['awk', '-F', '"\\t"', "'{printf \"%-8s %-14s [%s]\\n\",", '$1,', '$2,', '$5', "}'"],
    predicate: () => true,
    output: (r) => `${r.f1.padEnd(8)} ${r.f2.padEnd(14)} [${r.f5}]`,
  },
];

function extractColIndex(token: string): number | null {
  const match = token.match(/\$(\d)/);
  if (!match) return null;
  const idx = Number(match[1]);
  return idx >= 1 && idx <= 5 ? idx : null;
}

export const AwkPipelineDemo: React.FC = () => {
  const isDark = useResolvedTheme();
  const [presetId, setPresetId] = useState<string>(PRESETS[0].id);
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);

  const activePreset = useMemo(
    () => PRESETS.find((p) => p.id === presetId) ?? PRESETS[0],
    [presetId]
  );

  const matchedRows = useMemo(
    () => SAMPLE_ROWS.filter((r) => activePreset.predicate(r)),
    [activePreset]
  );

  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-4 sm:px-8 pt-20 pb-20 overflow-y-auto no-scrollbar">
      <div
        className={`w-full max-w-[820px] rounded-[4px] border transition-colors ${
          isDark
            ? 'bg-[#1b1b1a] border-white/10 text-[#e8e6e1]'
            : 'bg-[#f9f8f4] border-black/12 text-[#141414]'
        } shadow-[0_2px_6px_rgba(0,0,0,0.08),0_14px_36px_rgba(0,0,0,0.08)]`}
      >
        <div
          className={`px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2 ${
            isDark ? 'border-white/10' : 'border-black/10'
          }`}
        >
          <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>AWK FIELD PIPELINE BENCH · S-AI-PROJECTS/AWK</span>
          </div>
          <div className="flex items-center gap-1">
            {PRESETS.map((p) => {
              const active = p.id === activePreset.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    soundFX.detentClick(920);
                    setPresetId(p.id);
                  }}
                  className={`px-2.5 py-1 rounded-[3px] font-mono-tech text-[9.5px] uppercase transition-colors cursor-pointer ${
                    active
                      ? isDark
                        ? 'bg-[#e8e6e1] text-[#141414]'
                        : 'bg-[#141414] text-[#f9f8f4]'
                      : isDark
                      ? 'bg-[#232321] text-[#9c9a94] hover:text-[#e8e6e1]'
                      : 'bg-black/[0.05] text-[#555] hover:text-[#141414]'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`px-4 py-3.5 border-b font-mono-tech text-[12px] flex flex-wrap items-center gap-1.5 ${
            isDark ? 'bg-[#141413] border-white/10' : 'bg-[#efeee9] border-black/10'
          }`}
        >
          <span className="text-emerald-500 font-semibold mr-1">$</span>
          {activePreset.tokens.map((tok, i) => {
            const col = extractColIndex(tok);
            const isHighlighted = col !== null && hoveredCol === col;
            return (
              <span
                key={`${tok}-${i}`}
                onMouseEnter={() => {
                  if (col !== null) {
                    soundFX.tick(780 + col * 60, 0.012, 0.014);
                    setHoveredCol(col);
                  }
                }}
                onMouseLeave={() => setHoveredCol(null)}
                className={`px-1 py-0.5 rounded-[2px] transition-colors ${
                  col !== null
                    ? isHighlighted
                      ? 'bg-emerald-500 text-black font-semibold cursor-crosshair'
                      : isDark
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 cursor-crosshair'
                      : 'bg-emerald-600/15 text-emerald-800 border border-emerald-700/25 cursor-crosshair'
                    : isDark
                    ? 'text-[#c9c7c1]'
                    : 'text-[#333330]'
                }`}
              >
                {tok}
              </span>
            );
          })}
        </div>

        <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 overflow-x-auto">
            <div className="font-mono-tech text-[9.5px] uppercase text-[var(--ink-muted)] mb-2 flex items-center justify-between">
              <span>INPUT RECORDS (HOVER $1–$5 TOKENS ABOVE)</span>
              <span>NR = {SAMPLE_ROWS.length}</span>
            </div>
            <table className="w-full text-left font-mono-tech text-[11px] border-collapse">
              <thead>
                <tr className={isDark ? 'border-b border-white/10' : 'border-b border-black/10'}>
                  {COLUMNS.map((c, idx) => {
                    const colNum = idx + 1;
                    const active = hoveredCol === colNum;
                    return (
                      <th
                        key={c.token}
                        onMouseEnter={() => setHoveredCol(colNum)}
                        onMouseLeave={() => setHoveredCol(null)}
                        className={`py-1.5 px-2 font-medium cursor-crosshair transition-colors ${
                          active ? 'bg-emerald-500/25 text-emerald-400' : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        {c.token}
                        <span className="block text-[8.5px] opacity-65">{c.label}</span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {SAMPLE_ROWS.map((row) => {
                  const matched = activePreset.predicate(row);
                  const cells = [row.f1, row.f2, row.f3, String(row.f4), row.f5];
                  return (
                    <tr
                      key={row.f1}
                      className={`border-b transition-opacity ${
                        isDark ? 'border-white/5' : 'border-black/6'
                      } ${matched ? 'opacity-100' : 'opacity-30'}`}
                    >
                      {cells.map((val, idx) => {
                        const colNum = idx + 1;
                        const active = hoveredCol === colNum;
                        return (
                          <td
                            key={idx}
                            className={`py-1.5 px-2 transition-colors ${
                              active
                                ? isDark
                                  ? 'bg-emerald-500/20 text-emerald-300 font-semibold'
                                  : 'bg-emerald-500/18 text-emerald-900 font-semibold'
                                : ''
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="md:col-span-5 flex flex-col">
            <div className="font-mono-tech text-[9.5px] uppercase text-[var(--ink-muted)] mb-2 flex items-center justify-between">
              <span>PIPELINE OUTPUT</span>
              <span>MATCHED: {matchedRows.length}</span>
            </div>
            <div
              className={`flex-1 rounded-[3px] border p-3 font-mono-tech text-[11px] leading-relaxed space-y-1 ${
                isDark
                  ? 'bg-[#121211] border-white/10 text-emerald-300'
                  : 'bg-[#181817] border-black/15 text-emerald-300'
              }`}
            >
              {matchedRows.map((r) => (
                <div key={r.f1} className="whitespace-pre">
                  {activePreset.output(r)}
                </div>
              ))}
              {activePreset.summary && (
                <div className="pt-2 mt-2 border-t border-white/15 text-amber-300 font-semibold">
                  {activePreset.summary(matchedRows)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AwkPipelineDemo;
