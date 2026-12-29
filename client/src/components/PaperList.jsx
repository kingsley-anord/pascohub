import { PaperCard, PaperCardSkeleton } from '@/components/PaperCard';

const GRID = 'grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3';

/** Paper cards: one column on phones, a grid from 768 px. `isLoading` shows skeletons instead. `showSchool`: see PaperCard. */
export function PaperList({ papers = [], isLoading = false, showSchool = false }) {
  if (isLoading) {
    return (
      <div className={GRID} role="status" aria-label="Loading papers">
        {Array.from({ length: 6 }, (_, index) => (
          <PaperCardSkeleton key={index} showSchool={showSchool} />
        ))}
      </div>
    );
  }
  return (
    <ul className={GRID}>
      {papers.map((paper) => (
        <li key={paper.id}>
          <PaperCard paper={paper} showSchool={showSchool} />
        </li>
      ))}
    </ul>
  );
}
