import { sql } from "drizzle-orm";
import db from "../../utils/db";
import { skyMeasurement } from "../../utils/schema";

// One /day/<date> entry per local Madrid day that has measurements.
// Individual /record/<id> pages are left out: they are taken every 10 minutes
// and are reachable from the day pages.
export default defineSitemapEventHandler(async () => {
  const localDay = sql<string>`to_char((${skyMeasurement.createdAt} AT TIME ZONE 'UTC') AT TIME ZONE 'Europe/Madrid', 'YYYY-MM-DD')`;
  const days = await db
    .select({
      date: localDay,
      lastmod: sql<Date>`max(${skyMeasurement.createdAt})`.mapWith(
        skyMeasurement.createdAt
      ),
    })
    .from(skyMeasurement)
    .groupBy(localDay)
    .orderBy(localDay);

  return days.map(({ date, lastmod }) => ({
    loc: `/day/${date}`,
    lastmod,
  }));
});
