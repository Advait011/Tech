import { Check, Minus, X } from 'lucide-react';

type CellState = 'yes' | 'partial' | 'no';

interface ComparisonRow {
  criterion: string;
  salar: { state: CellState; note: string };
  inHouse: { state: CellState; note: string };
  freelancers: { state: CellState; note: string };
  traditional: { state: CellState; note: string };
  diy: { state: CellState; note: string };
}

const ROWS: ComparisonRow[] = [
  {
    criterion: 'Design, Engineering & Marketing Under One Roof',
    salar: { state: 'yes', note: 'Integrated team' },
    inHouse: { state: 'partial', note: 'High payroll' },
    freelancers: { state: 'no', note: 'Single skill' },
    traditional: { state: 'yes', note: 'Siloed departments' },
    diy: { state: 'no', note: 'Templates only' },
  },
  {
    criterion: 'Direct Senior Creative Direction',
    salar: { state: 'yes', note: 'Hands-on leads' },
    inHouse: { state: 'partial', note: 'Hard to recruit' },
    freelancers: { state: 'partial', note: 'Varies widely' },
    traditional: { state: 'no', note: 'Junior handoffs' },
    diy: { state: 'no', note: 'Self-guided' },
  },
  {
    criterion: 'Zero Full-Time Hiring Overhead',
    salar: { state: 'yes', note: 'Flexible scope' },
    inHouse: { state: 'no', note: 'Salaries & hiring' },
    freelancers: { state: 'yes', note: 'Per project' },
    traditional: { state: 'partial', note: 'Long lock-ins' },
    diy: { state: 'yes', note: 'Monthly tool fees' },
  },
  {
    criterion: 'Structured 4-Stage Delivery Workflow',
    salar: { state: 'yes', note: 'Discover to Grow' },
    inHouse: { state: 'partial', note: 'Needs management' },
    freelancers: { state: 'no', note: 'Ad-hoc process' },
    traditional: { state: 'yes', note: 'Slow approvals' },
    diy: { state: 'no', note: 'Trial & error' },
  },
  {
    criterion: 'Custom Code, Speed & Technical SEO',
    salar: { state: 'yes', note: 'Engineered bespoke' },
    inHouse: { state: 'yes', note: 'If staffed well' },
    freelancers: { state: 'partial', note: 'Inconsistent QA' },
    traditional: { state: 'partial', note: 'Heavy themes' },
    diy: { state: 'no', note: 'Bloated builders' },
  },
  {
    criterion: 'Admin CMS & Full Asset Ownership',
    salar: { state: 'yes', note: '100% client-owned' },
    inHouse: { state: 'yes', note: 'Internal' },
    freelancers: { state: 'partial', note: 'Mixed handoff' },
    traditional: { state: 'partial', note: 'Retainer lock-in' },
    diy: { state: 'no', note: 'Platform lock-in' },
  },
];

function StatusIcon({ state, highlight }: { state: CellState; highlight?: boolean }) {
  if (state === 'yes') {
    return (
      <span
        className={`inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 ${
          highlight ? 'bg-[#A5FF00] text-[#111111]' : 'bg-white/10 text-white'
        }`}
      >
        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
      </span>
    );
  }
  if (state === 'partial') {
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/5 text-[#A0A0A0] shrink-0">
        <Minus className="w-3.5 h-3.5" strokeWidth={2} />
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/[0.03] text-[#666666] shrink-0">
      <X className="w-3.5 h-3.5" strokeWidth={2} />
    </span>
  );
}

export function WhyChooseUsSection() {
  return (
    <section id="why-us" className="py-24 sm:py-32 bg-[#080808] border-b border-white/10">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-4">
            Why Choose Us
          </p>
          <h2
            className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-[1.08]"
            style={{ textWrap: 'balance' }}
          >
            How SALAR TECH MEDIA compares to traditional options.
          </h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0D0D0D]">
          <table className="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-[0.08em]">
                <th className="py-5 px-6 font-semibold text-[#A0A0A0] w-[28%]">
                  Operational Factor
                </th>
                <th className="py-5 px-5 font-extrabold text-[#111111] bg-[#A5FF00] w-[16%]">
                  SALAR TECH MEDIA
                </th>
                <th className="py-5 px-5 font-semibold text-white/80 w-[14%]">In-House Team</th>
                <th className="py-5 px-5 font-semibold text-white/80 w-[14%]">Freelancers</th>
                <th className="py-5 px-5 font-semibold text-white/80 w-[14%]">Traditional Agency</th>
                <th className="py-5 px-5 font-semibold text-white/80 w-[14%]">DIY Tools</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm">
              {ROWS.map((row) => (
                <tr key={row.criterion} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-5 px-6 font-medium text-white">{row.criterion}</td>
                  <td className="py-5 px-5 bg-[#A5FF00]/[0.07] border-x border-[#A5FF00]/25">
                    <div className="flex items-center gap-2.5">
                      <StatusIcon state={row.salar.state} highlight />
                      <span className="text-xs font-semibold text-white">{row.salar.note}</span>
                    </div>
                  </td>
                  <td className="py-5 px-5">
                    <div className="flex items-center gap-2">
                      <StatusIcon state={row.inHouse.state} />
                      <span className="text-xs text-[#A0A0A0]">{row.inHouse.note}</span>
                    </div>
                  </td>
                  <td className="py-5 px-5">
                    <div className="flex items-center gap-2">
                      <StatusIcon state={row.freelancers.state} />
                      <span className="text-xs text-[#A0A0A0]">{row.freelancers.note}</span>
                    </div>
                  </td>
                  <td className="py-5 px-5">
                    <div className="flex items-center gap-2">
                      <StatusIcon state={row.traditional.state} />
                      <span className="text-xs text-[#A0A0A0]">{row.traditional.note}</span>
                    </div>
                  </td>
                  <td className="py-5 px-5">
                    <div className="flex items-center gap-2">
                      <StatusIcon state={row.diy.state} />
                      <span className="text-xs text-[#A0A0A0]">{row.diy.note}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
