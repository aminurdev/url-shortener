/* eslint-disable @next/next/no-img-element -- static SVG */
import { Breakdown } from "@/components/analytics/breakdown";

// Sample month: quiet weekends, a spike on the day the link was shared
const DAYS = [
  12, 18, 21, 9, 7, 24, 26, 22, 31, 28, 11, 9, 33, 84, 71, 52, 40, 19, 15, 36, 38, 41, 35, 39, 17,
  14, 43, 46, 44, 51,
];
const COUNTRIES = [
  { name: "Bangladesh", value: 486 },
  { name: "India", value: 231 },
  { name: "United Kingdom", value: 118 },
  { name: "United Arab Emirates", value: 77 },
];

const CONTROLS = [
  {
    title: "Your own address",
    text: "End the link with a word people can read, remember and type.",
  },
  {
    title: "Change where it goes",
    text: "Sent the wrong page? Edit the destination and the same link opens the right one.",
  },
  {
    title: "An end date",
    text: "Let an offer or invitation stop working on the day it should.",
  },
  {
    title: "Tags and search",
    text: "Group links by campaign or client, then find any of them in a second.",
  },
];

export const Features = () => (
  <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
    <h2 className="max-w-xl text-3xl font-semibold tracking-tight">
      Then see what happens to the link you sent
    </h2>
    <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="rounded-xl border bg-card p-6">
        <h3 className="text-lg font-semibold tracking-tight">Who clicked, and where from</h3>
        <p className="mt-1 max-w-lg text-muted-foreground">
          Clicks per day, country, city, device and source. Chat apps that only load the preview
          aren’t counted.
        </p>
        <div className="mt-6 grid grid-cols-1 items-end gap-6 md:grid-cols-2">
          <div>
            <div className="flex h-44 items-end gap-[3px]" role="img" aria-label="Sample chart of clicks per day">
              {DAYS.map((value, index) => (
                <span
                  key={index}
                  className="flex-1 rounded-t-[2px] bg-primary/80"
                  style={{ height: `${(value / 84) * 100}%` }}
                />
              ))}
            </div>
            <p className="mt-3 border-t pt-2 text-xs text-muted-foreground">
              30 days of clicks, sample data
            </p>
          </div>
          <Breakdown title="Countries" tabs={[{ label: "Countries", items: COUNTRIES }]} />
        </div>
      </div>
      <div className="flex flex-col rounded-xl border bg-card p-6">
        <h3 className="text-lg font-semibold tracking-tight">A QR code for paper</h3>
        <p className="mt-1 text-muted-foreground">
          Put the same link on a poster, menu or business card. Scans count too.
        </p>
        <div className="mt-6 flex flex-1 items-center justify-center rounded-lg border bg-white p-8">
          <img
            src="/assets/qr-sample.svg"
            alt="Sample QR code"
            width={168}
            height={168}
            className="aspect-square w-full max-w-[10.5rem]"
          />
        </div>
      </div>
    </div>
    <dl className="mt-12 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {CONTROLS.map(({ title, text }) => (
        <div key={title} className="border-t-2 border-foreground pt-4">
          <dt className="font-semibold tracking-tight">{title}</dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</dd>
        </div>
      ))}
    </dl>
  </section>
);
