import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { fillTemplate } from "@/lib/text";
import { workshopPagePath } from "@/lib/workshop";

export type WorkshopPagerLabels = {
  label: string;
  newer: string;
  older: string;
  /** The links' names for a reader who hears them, out of their context: "Newer pieces". */
  newerName: string;
  olderName: string;
  /** `{n}` and `{total}` are replaced. */
  position: string;
};

type WorkshopPagerProps = {
  page: number;
  total: number;
  newer: number | null;
  older: number | null;
  labels: WorkshopPagerLabels;
};

const LINK =
  "group -my-3 inline-flex items-center gap-1.5 py-3 font-mono text-meta text-iris underline decoration-1 underline-offset-4 transition-colors duration-200 hover:text-foreground";
const ARROW = "size-3.5 transition-transform duration-200";

/**
 * Under the workshop's index once it runs to more than one page: the newer
 * pieces to the left and the older to the right, as the list runs newest
 * first, with where the reader is between them. Left out for a single page;
 * a link with nowhere to go is left out rather than greyed.
 */
const WorkshopPager = ({ page, total, newer, older, labels }: WorkshopPagerProps) => {
  if (total <= 1) return null;
  return (
    <nav aria-label={labels.label} className="mt-8 grid grid-cols-3 items-center gap-x-4 lg:mt-10">
      <div className="flex">
        {newer && (
          <Link
            to={workshopPagePath(newer)}
            rel="prev"
            aria-label={labels.newerName}
            className={LINK}
          >
            <ArrowLeft aria-hidden="true" className={`${ARROW} group-hover:-translate-x-0.5`} />
            {labels.newer}
          </Link>
        )}
      </div>
      <p className="whitespace-nowrap text-center font-mono text-meta text-muted-foreground">
        {fillTemplate(labels.position, { n: page, total })}
      </p>
      <div className="flex justify-end">
        {older && (
          <Link
            to={workshopPagePath(older)}
            rel="next"
            aria-label={labels.olderName}
            className={LINK}
          >
            {labels.older}
            <ArrowRight aria-hidden="true" className={`${ARROW} group-hover:translate-x-0.5`} />
          </Link>
        )}
      </div>
    </nav>
  );
};

export default WorkshopPager;
