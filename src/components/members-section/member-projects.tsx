import { ProjectListCard } from "@/components/project-card/project-list-card";
import { getMemberProjects } from "@/services/members";

interface Props {
  memberId: number;
}

// The member's projects with the same cards as the Proyectos page.
export default async function MemberProjects({ memberId }: Props) {
  const memberProjects = await getMemberProjects(memberId);

  return (
    <ul className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {memberProjects.docs.map((project) => (
        <li key={project.id}>
          <ProjectListCard project={project} />
        </li>
      ))}
    </ul>
  );
}
