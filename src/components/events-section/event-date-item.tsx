import { formatLab } from "@/lib/dates";

interface Props {
  date: Date;
}

export const EventDateItem = ({ date }: Props) => {
  return (
    <span className="rounded-full bg-primary/20 px-2 py-1 text-white">
      {formatLab(date, "dd/MMM/yy '@' HH:mm 'h'")}
    </span>
  );
};
