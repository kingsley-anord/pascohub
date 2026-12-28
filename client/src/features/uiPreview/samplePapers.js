const school = {
  slug: 'university-of-ghana',
  name: 'University of Ghana',
  shortName: null,
};

const base = {
  school,
  level: 200,
  fileKind: 'IMAGES',
  fileCount: 3,
  thumbUrl: '/mock/sample-page.svg',
  viewCount: 40,
  createdAt: '2026-06-01T10:30:00.000Z',
};

// PaperSummary objects (docs/04-data-contract.md): photos, a PDF and a long title.
export const SAMPLE_PAPERS = [
  {
    ...base,
    id: 'p1',
    course: { code: 'CSM281', title: 'Data Structures' },
    year: 2025,
    semester: 'FIRST',
    examType: 'END_OF_SEM',
    uploader: { nickname: 'kofi_codes' },
    voteCount: 12,
  },
  {
    ...base,
    id: 'p5',
    course: { code: 'DCIT203', title: 'Digital and Logic Systems' },
    year: 2024,
    semester: 'SECOND',
    examType: 'MIDSEM',
    uploader: { nickname: 'ama_reads' },
    fileKind: 'PDF',
    fileCount: 1,
    thumbUrl: null,
    voteCount: 1,
  },
  {
    ...base,
    id: 'p2',
    course: { code: 'CSM157', title: 'Introduction to Structured Programming and Problem Solving' },
    year: 2023,
    semester: 'FIRST',
    examType: 'RESIT',
    uploader: { nickname: 'past_paper_pro_2026_' },
    voteCount: 0,
  },
];
