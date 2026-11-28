import { Card, CardContent, CardHeader, CardTitle } from "#components/ui/card";
import { displayDate, number, VEHICLE } from "../../lib/tracker";
import type { FuelGaugeEstimate } from "./selectors";

type Props = {
  gauge: FuelGaugeEstimate;
};

// Twenty divisions: five divisions per quarter tank.
const SEGMENTS = 20;

export function FuelGauge({ gauge }: Props) {
  const fraction = gauge.available
    ? Math.min(1, Math.max(0, gauge.percentRemaining))
    : 0;
  const litSegments = Math.round(fraction * SEGMENTS);
  const levelPercent = Math.round(fraction * 100);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Estimated fuel level</CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='rounded-xl border border-slate-800 bg-slate-950 px-4 py-6 text-slate-100 shadow-inner sm:px-6'>
          <div className='mb-6 flex items-center justify-between gap-4'>
            <div>
              <p className='text-xs font-medium tracking-widest text-cyan-300 uppercase'>
                Fuel
              </p>
              <p className='mt-1 text-2xl font-semibold tabular-nums'>
                {gauge.available ? `${levelPercent}%` : "--"}
              </p>
            </div>
            <svg
              aria-hidden='true'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='1.8'
              strokeLinecap='round'
              strokeLinejoin='round'
              className='size-8 text-cyan-300'
            >
              <path d='M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16' />
              <path d='M3 21h13M6 7h7v5H6z' />
              <path d='M15 9h2l2 3v6a2 2 0 0 0 4 0v-7l-3-4' />
            </svg>
          </div>

          <div
            role={gauge.available ? "meter" : undefined}
            aria-label={
              gauge.available ? "Estimated fuel remaining" : undefined
            }
            aria-valuemin={gauge.available ? 0 : undefined}
            aria-valuemax={gauge.available ? 100 : undefined}
            aria-valuenow={gauge.available ? levelPercent : undefined}
            className='space-y-3'
          >
            <div className='flex items-center gap-2 sm:gap-3'>
              <span className='text-sm font-semibold text-slate-300'>E</span>
              <div className='flex h-8 min-w-0 flex-1 items-stretch gap-0.5 sm:gap-1'>
                {Array.from({ length: SEGMENTS }, (_, index) => {
                  const lit = gauge.available && index < litSegments;
                  const color = !lit
                    ? "bg-slate-700"
                    : index < 3
                      ? "bg-amber-400"
                      : "bg-cyan-300";

                  return (
                    <span
                      key={index}
                      aria-hidden='true'
                      className={`min-w-0 flex-1 rounded-xs ${color} ${index % 5 === 0 ? "ml-0.5" : ""}`}
                    />
                  );
                })}
              </div>
              <span className='text-sm font-semibold text-slate-300'>F</span>
            </div>
            <div className='mx-4 flex justify-between text-[11px] tabular-nums text-slate-400 sm:mx-5'>
              <span>0</span>
              <span>1/4</span>
              <span>1/2</span>
              <span>3/4</span>
              <span>Full</span>
            </div>
          </div>

          <p className='mt-5 text-xs text-slate-400'>
            Calculated from logged trips and fuel purchases, not the car's fuel
            sensor.
          </p>
        </div>

        {gauge.available ? (
          <>
            <div className='grid grid-cols-2 gap-3'>
              <div className='rounded-lg border p-3'>
                <p className='text-xs text-muted-foreground'>Fuel remaining</p>
                <p className='mt-1 text-lg font-semibold tabular-nums'>
                  {number(gauge.gallonsRemaining, 2)}{" "}
                  <span className='text-sm font-normal'>gal</span>
                </p>
              </div>
              <div className='rounded-lg border p-3'>
                <p className='text-xs text-muted-foreground'>Estimated range</p>
                <p className='mt-1 text-lg font-semibold tabular-nums'>
                  {number(gauge.estimatedMilesRemaining)}{" "}
                  <span className='text-sm font-normal'>mi</span>
                </p>
              </div>
            </div>
            <p className='text-xs text-muted-foreground'>
              Last full tank: {displayDate(gauge.lastFullDate)}. Capacity:{" "}
              {number(gauge.tankGallons, 1)} gallons.
            </p>
          </>
        ) : (
          <p className='text-sm text-muted-foreground'>
            To begin estimating fuel remaining, edit your most recent complete
            fill-up and enable <strong>Filled tank to full</strong>. Earlier
            entries remain unchanged. Tank capacity:{" "}
            {number(VEHICLE.tankGallons, 1)} gallons.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
