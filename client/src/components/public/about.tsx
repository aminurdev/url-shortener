import React from "react";
import MaxWidthWrapper from "./MaxWidthWrapper";
import { CheckCircle2 } from "lucide-react";
import Image from "next/image";

const featuresData = [
  {
    eyebrow: "Custom Chat Link Previews",
    subtitle: "Stand out in WhatsApp, Slack, and Discord",
    image: "/assets/01_feature-img_desktop@2x.png",
    description:
      "Control exactly what your audience sees before they click. Upload a custom icon, write a crisp title and description, and preview the chat card live.",
    details: [
      "Serve Open Graph & Twitter Card metadata directly to WhatsApp, Telegram, Discord, Slack, and iMessage crawlers.",
      "Upload custom icons or pick from built-in gradient icon presets automatically optimized to crisp PNG.",
      "Choose memorable custom aliases that inspire trust and boost click-through rates.",
    ],
  },
  {
    eyebrow: "Live ip-api.com Geolocation",
    subtitle: "Understand every click in real time",
    image: "/assets/02_feature-img_desktop@2x.png",
    description:
      "Go beyond basic click counts with accurate country, city, region, ISP, browser, OS, device, and referrer insights across customizable time ranges.",
    details: [
      "Identify top-performing regions, cities, and networks with rate-limit-safe ip-api.com telemetry.",
      "Filter out chat preview bots automatically so your analytics reflect real human visitors.",
      "Inspect 7-day, 30-day, 90-day, and all-time trends plus click-by-click activity logs.",
    ],
  },
  {
    eyebrow: "Full Link Lifecycle Control",
    subtitle: "Organize, schedule, and export from one workspace",
    image: "/assets/03_feature-img_desktop@2x.png",
    description:
      "Manage every campaign link effortlessly with tags, optional expiration dates, archive controls, instant search, and one-click CSV exports.",
    details: [
      "Tag links by campaign and filter your workspace instantaneously with Ctrl+K global search.",
      "Update destination URLs or preview icons anytime without breaking printed QR codes.",
      "Set automatic expiration dates or archive links whenever a campaign concludes.",
    ],
  },
];

const AboutLinks = () => {
  return (
    <div className="divide-y">
      {featuresData.map(({ eyebrow, subtitle, description, image, details }, i) => (
        <MaxWidthWrapper
          key={eyebrow}
          className={`flex flex-col py-16 sm:py-20 gap-10 lg:gap-14 items-center ${
            i === 1 ? "md:flex-row-reverse" : "md:flex-row"
          }`}
        >
          <div className="md:w-1/2 space-y-5">
            <div className="space-y-2.5 border-b pb-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                {eyebrow}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                {subtitle}
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                {description}
              </p>
            </div>
            <ul className="space-y-3">
              {details.map((element) => (
                <li className="flex gap-3 items-start text-sm sm:text-base" key={element}>
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{element}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:w-1/2 rounded-2xl border bg-muted/40 p-4 shadow-sm">
            <Image
              src={image}
              alt={subtitle}
              width={800}
              height={600}
              className="rounded-xl w-full h-auto"
            />
          </div>
        </MaxWidthWrapper>
      ))}
    </div>
  );
};

export default AboutLinks;
