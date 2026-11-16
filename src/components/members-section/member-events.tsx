import { EventsGrid } from "@/components/events-section/events-grid";
import { getMemberEvents } from "@/services/members";

interface Props {
  memberId: number;
}

// The member's events with the same cards as the Eventos page.
export default async function MemberEvents({ memberId }: Props) {
  const memberEvents = await getMemberEvents(memberId);

  return <EventsGrid events={memberEvents.docs} />;
}
