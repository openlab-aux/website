import type { APIRoute } from "astro";
import { createEvents, type EventAttributes } from "ics";
import { getEvents, type CalendarEvent } from "../../util/event";

function mapDirectus(
  serverUrl: string,
  directusEvent: CalendarEvent,
): EventAttributes {
  const baseValue: Partial<EventAttributes> = {
    uid: directusEvent.id,
    title: directusEvent.title,
    description: directusEvent.description,
    location: directusEvent.location,
    url: `http://${serverUrl}/events/${directusEvent.id}`,
    recurrenceRule:
      directusEvent.recurring?.replace(/^RRULE:/, "") ?? undefined,
    classification: directusEvent.public ? "PUBLIC" : "PRIVATE",
  };

  const start = directusEvent.starts_at.toMillis();

  if (directusEvent.ends_at) {
    return {
      ...baseValue,
      start,
      end: directusEvent.ends_at.toMillis(),
    };
  } else {
    return { ...baseValue, start, duration: { days: 1 } };
  }
}

export const GET: APIRoute = async ({ request }) => {
  const directusEvents = await getEvents();
  const ics = createEvents(
    directusEvents.map((event) =>
      mapDirectus(request.headers.get("host")!, event),
    ),
  );

  if (ics.error) {
    console.error(ics.error);
    return new Response(ics.error.message);
  }

  return new Response(ics.value, {
    headers: {
      "Content-Type": "text/calendar",
    },
  });
};
