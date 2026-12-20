import { useState } from 'react';
import { Building2, Globe2, MapPin } from 'lucide-react';
import { OPERATIONAL_MARKETS, OperationalMarket } from '../../data/countries';

interface InteractiveWorldMapProps {
  compact?: boolean;
}

/**
 * Simplified, geographically proportionate SVG world map highlighting:
 * - Group Offices: UAE (Dubai) & Oman (Sohar)
 * - Sourcing & Trading Markets (No Offices): China & South Africa
 */
export function InteractiveWorldMap({ compact = false }: InteractiveWorldMapProps) {
  const [activeId, setActiveId] = useState<OperationalMarket['id']>('uae');
  const active =
    OPERATIONAL_MARKETS.find((m) => m.id === activeId) ?? OPERATIONAL_MARKETS[0];

  const uae = OPERATIONAL_MARKETS[0];
  const oman = OPERATIONAL_MARKETS[1];
  const china = OPERATIONAL_MARKETS[2];
  const southAfrica = OPERATIONAL_MARKETS[3];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* SVG Map Panel */}
      <div className="lg:col-span-8">
        <div className="overflow-hidden rounded-lg border border-[#E1E6E8] bg-[#F6F8F7] p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#465359]">
            <div className="flex flex-wrap items-center gap-5">
              <span className="inline-flex items-center gap-2 font-medium text-[#172227]">
                <span className="inline-block h-3 w-3 rounded-full bg-[#004E54] ring-2 ring-[#C89211]/50" />
                Group Office (UAE &amp; Oman)
              </span>
              <span className="inline-flex items-center gap-2 font-medium text-[#172227]">
                <span className="inline-block h-3 w-3 rotate-45 border-2 border-[#C89211] bg-white" />
                Sourcing / Trading Market
              </span>
            </div>
            <span className="text-[#465359]">Select a marker for details</span>
          </div>

          <svg
            viewBox="0 0 1000 470"
            className={`w-full h-auto ${compact ? 'max-h-[340px]' : 'max-h-[420px]'}`}
            role="img"
            aria-label="Map of Terra Axis Group offices in UAE and Oman and sourcing and trading markets in China and South Africa"
          >
            {/* Subtle graticule lines */}
            <g stroke="#DFE7E7" strokeWidth="0.75">
              {[100, 200, 300, 400].map((y) => (
                <line key={y} x1="0" y1={y} x2="1000" y2={y} />
              ))}
              {[150, 300, 450, 600, 750, 900].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="470" />
              ))}
            </g>

            {/* Simplified proportionate world landmass silhouettes */}
            <g fill="#DCE6E6" stroke="#C5D4D4" strokeWidth="0.8">
              {/* North America */}
              <path d="M90,70 L185,55 L265,68 L295,95 L260,128 L235,155 L210,192 L188,210 L175,200 L165,175 L138,155 L110,122 L82,96 Z" />
              {/* Greenland */}
              <path d="M300,32 L365,28 L380,55 L345,76 L310,60 Z" />
              {/* South America */}
              <path d="M228,232 L270,224 L315,248 L330,285 L302,338 L278,392 L254,422 L242,402 L244,340 L226,288 L218,255 Z" />
              {/* Europe */}
              <path d="M452,72 L515,62 L565,78 L585,105 L562,126 L530,130 L495,134 L468,125 L446,104 Z" />
              {/* UK */}
              <path d="M450,90 L460,88 L462,106 L448,107 Z" />
              {/* Africa */}
              <path d="M455,152 L532,146 L592,162 L614,195 L616,225 L595,256 L588,308 L572,345 L550,352 L532,324 L516,272 L486,252 L456,225 L442,190 Z" />
              {/* Madagascar */}
              <path d="M604,300 L616,294 L618,325 L606,332 Z" />
              {/* Middle East + Asia */}
              <path d="M565,105 L635,72 L735,62 L855,70 L920,92 L900,128 L870,152 L855,188 L825,212 L790,228 L770,256 L748,242 L738,215 L712,240 L692,216 L675,204 L658,195 L630,208 L602,192 L582,168 L565,142 Z" />
              {/* Arabian Peninsula emphasis */}
              <path
                d="M598,172 L636,166 L666,182 L658,204 L628,214 L602,198 Z"
                fill="#C2D7D7"
                stroke="#004E54"
                strokeWidth="0.8"
              />
              {/* India accent */}
              <path d="M686,185 L718,186 L722,218 L705,248 L692,226 Z" />
              {/* Japan */}
              <path d="M882,135 L895,126 L902,148 L888,162 Z" />
              {/* Indonesia */}
              <path d="M775,264 L818,266 L838,274 L812,282 L772,276 Z" />
              {/* Australia */}
              <path d="M798,308 L868,302 L905,332 L898,372 L854,386 L802,374 L788,338 Z" />
            </g>

            {/* Animated Trade Corridor Connection Arcs */}
            <g fill="none" strokeLinecap="round">
              <path
                d={`M ${uae.mapX} ${uae.mapY} Q 735 128 ${china.mapX} ${china.mapY}`}
                stroke="#004E54"
                strokeWidth="1.6"
                strokeDasharray="5 5"
                opacity="0.7"
              />
              <path
                d={`M ${oman.mapX} ${oman.mapY} Q 748 152 ${china.mapX} ${china.mapY}`}
                stroke="#C89211"
                strokeWidth="1.4"
                strokeDasharray="4 6"
                opacity="0.75"
              />
              <path
                d={`M ${uae.mapX} ${uae.mapY} Q 625 270 ${southAfrica.mapX} ${southAfrica.mapY}`}
                stroke="#004E54"
                strokeWidth="1.6"
                strokeDasharray="5 5"
                opacity="0.7"
              />
              <path
                d={`M ${oman.mapX} ${oman.mapY} Q 645 278 ${southAfrica.mapX} ${southAfrica.mapY}`}
                stroke="#C89211"
                strokeWidth="1.4"
                strokeDasharray="4 6"
                opacity="0.75"
              />
            </g>

            {/* Interactive Markers */}
            {OPERATIONAL_MARKETS.map((market) => {
              const isActive = market.id === active.id;
              return (
                <g
                  key={market.id}
                  transform={`translate(${market.mapX}, ${market.mapY})`}
                  className="cursor-pointer focus:outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`${market.name} — ${market.role}`}
                  aria-pressed={isActive}
                  onClick={() => setActiveId(market.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveId(market.id);
                    }
                  }}
                >
                  {isActive && (
                    <circle
                      r={market.hasOffice ? 15 : 14}
                      fill={market.hasOffice ? '#004E54' : '#C89211'}
                      opacity="0.18"
                    />
                  )}

                  {market.hasOffice ? (
                    <circle
                      r={isActive ? 7.5 : 6}
                      fill="#004E54"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  ) : (
                    <rect
                      x={isActive ? -6.5 : -5.5}
                      y={isActive ? -6.5 : -5.5}
                      width={isActive ? 13 : 11}
                      height={isActive ? 13 : 11}
                      transform="rotate(45)"
                      fill="#FFFFFF"
                      stroke="#C89211"
                      strokeWidth="2.4"
                    />
                  )}

                  {/* Label positioned cleanly without UAE/Oman collision */}
                  <text
                    x={
                      market.id === 'uae'
                        ? -12
                        : market.id === 'oman'
                        ? 12
                        : market.id === 'china'
                        ? 14
                        : 14
                    }
                    y={
                      market.id === 'uae'
                        ? -10
                        : market.id === 'oman'
                        ? 16
                        : market.id === 'china'
                        ? 4
                        : 5
                    }
                    textAnchor={market.id === 'uae' ? 'end' : 'start'}
                    className="font-display text-[12px] font-bold"
                    fill={isActive ? '#004E54' : '#172227'}
                  >
                    {market.shortName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Accessible list alternative */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="tablist" aria-label="Select operational market">
          {OPERATIONAL_MARKETS.map((m) => {
            const isSelected = m.id === active.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveId(m.id)}
                className={`flex flex-col items-start rounded-md border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#004E54] ${
                  isSelected
                    ? 'border-[#004E54] bg-[#EAF2F2] text-[#004E54]'
                    : 'border-[#E1E6E8] bg-white text-[#465359] hover:border-[#004E54]/40'
                }`}
              >
                <span className="font-display text-sm font-bold text-[#172227]">
                  {m.shortName}
                </span>
                <span className="mt-0.5 text-[11px] text-[#465359]">
                  {m.hasOffice ? m.officeLabel : 'Market Only'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Market Detail Card */}
      <div className="lg:col-span-4">
        <div className="rounded-lg border border-[#E1E6E8] bg-white p-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#004E54]">
            {active.hasOffice ? (
              <Building2 className="h-4 w-4 text-[#946809]" aria-hidden="true" />
            ) : (
              <Globe2 className="h-4 w-4 text-[#946809]" aria-hidden="true" />
            )}
            <span>{active.role}</span>
          </div>
          <h3 className="mt-2 font-display text-xl font-bold text-[#172227]">
            {active.name}
          </h3>
          {active.officeLabel && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#465359]">
              <MapPin className="h-3.5 w-3.5 text-[#004E54]" aria-hidden="true" />
              <span>{active.officeLabel}</span>
            </p>
          )}
          <div className="gold-rule my-4" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-[#465359]">{active.description}</p>
          <ul className="mt-5 space-y-2 border-t border-[#E1E6E8] pt-4 text-sm text-[#172227]">
            {active.activities.map((act) => (
              <li key={act} className="flex items-start gap-2.5">
                <span
                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#C89211]"
                  aria-hidden="true"
                />
                <span>{act}</span>
              </li>
            ))}
          </ul>
          {active.disclaimer && (
            <p className="mt-5 rounded-md bg-[#F6F8F7] px-3 py-2 text-xs font-medium text-[#465359]">
              {active.disclaimer}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
