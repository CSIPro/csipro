import { FC, ReactNode } from "react";

import { PopulatedMember } from "@/models/members";

import {
  MembersPagination,
  MembersPaginationProps,
} from "./members-pagination";
import { MemberCard } from "../member-card/member-card";

interface MembersWrapperProps extends MembersPaginationProps {
  members: Array<PopulatedMember>;
}

export const MembersWrapper: FC<MembersWrapperProps> = ({
  members,
  ...paginationProps
}) => {
  return (
    <Members {...paginationProps}>
      {members.map((member) => (
        <MemberCard key={member.id} member={member} />
      ))}
    </Members>
  );
};

interface DesktopMembersProps extends MembersPaginationProps {
  children: ReactNode;
}

const Members: FC<DesktopMembersProps> = ({ children, ...paginationProps }) => {
  return (
    <div className="flex flex-col gap-8">
      <div className="grid w-full grid-cols-2 flex-col items-center gap-2 px-2 max-md:justify-items-center md:grid-cols-2 md:items-center md:justify-items-center md:gap-10 lg:grid-cols-3 xl:grid-cols-4">
        {children}
      </div>
      <MembersPagination {...paginationProps} />
    </div>
  );
};
