import { FC } from "react";

import { PopulatedMember } from "@/models/members";

import { MemberCard } from "../member-card/member-card";

interface Props {
  members: Array<PopulatedMember>;
}

export const MembersGrid: FC<Props> = ({ members }) => {
  if (members.length === 0) {
    return (
      <p className="py-12 text-center text-white/60">
        No hay miembros en esta página.
      </p>
    );
  }

  return (
    <ul className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 md:gap-8 lg:grid-cols-4">
      {members.map((member) => (
        <li key={member.id}>
          <MemberCard member={member} />
        </li>
      ))}
    </ul>
  );
};
