// Netlify scheduled function: once a day, ask the site to email posters
// whose job posts, facility listings, or Ready to Work profiles are about
// to expire. Netlify runs this automatically on the live site; no setup
// is needed beyond uploading this file.
// Schedule is in UTC: 16:00 UTC is 8am Pacific (9am during daylight time).

export default async () => {
  const base = process.env.URL || "https://incarelist.com";
  const res = await fetch(`${base}/api/cron/expiry-reminders`, {
    method: "POST",
    headers: { "x-cron-secret": process.env.CRON_SECRET || "" },
  });
  console.log("expiry reminders:", res.status, await res.text());
};

export const config = {
  schedule: "0 16 * * *",
};
