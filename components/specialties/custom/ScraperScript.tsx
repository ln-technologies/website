"use client";

// The scraper script that types itself out. Moved from the old Personal tools
// practice screen (components/PersonalToolsPractice.tsx) when /about was redesigned.
// It mounts when its tab opens, so the typing starts then.

import { useEffect, useState } from "react";
import { EditTool } from "@/components/EditTool";

const SCRAPER_CODE = `// scraper/social-media.ts
import puppeteer from "puppeteer";

export async function scrapePosts(
  platform: string,
  username: string,
) {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  await page.goto(\`https://\${platform}.com/\${username}\`);
  await page.waitForSelector("[data-post]");

  const posts = await page.evaluate(() =>
    [...document.querySelectorAll("[data-post]")].map((el) => ({
      content: el.querySelector(".caption")?.textContent ?? "",
      likes: parseInt(
        el.querySelector(".likes")?.textContent ?? "0",
      ),
      timestamp: el.querySelector("time")?.dateTime ?? "",
    })),
  );

  await browser.close();
  return posts;
}`;


export default function ScraperScript() {
  const [typed, setTyped] = useState("");
  const [toolState, setToolState] = useState<"waiting" | "pending" | "completed">("waiting");

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    const startDelay = setTimeout(() => {
      setToolState("pending");
      let i = 0;
      interval = setInterval(() => {
        i++;
        setTyped(SCRAPER_CODE.slice(0, i));
        if (i >= SCRAPER_CODE.length) {
          if (interval) clearInterval(interval);
          setToolState("completed");
        }
      }, 18);
    }, 600);
    return () => {
      clearTimeout(startDelay);
      if (interval) clearInterval(interval);
    };
  }, []);

  return (
    <div className="p-4 sm:p-5">
      <p className="page-copy mb-5 max-w-2xl">
        Point it at an Instagram profile, TikTok page, or Twitter feed and it returns a clean, structured dataset
        ready to pipe into a dashboard, spreadsheet, or another automation.
      </p>
      <EditTool state={toolState} variant="write" filePath="scraper/social-media.ts" newContent={typed} />
    </div>
  );
}
