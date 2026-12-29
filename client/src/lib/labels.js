// Words for the contract's enum values (docs/04-data-contract.md).
export const SEMESTER_LABELS = {
  FIRST: '1st semester',
  SECOND: '2nd semester',
  THIRD: '3rd semester', // only on older papers
};

/** What people can pick (D-040), as [value, label] pairs. */
export const SEMESTER_OPTIONS = ['FIRST', 'SECOND'].map((semester) => [semester, SEMESTER_LABELS[semester]]);

export const EXAM_TYPE_LABELS = {
  MIDSEM: 'Mid-semester',
  END_OF_SEM: 'End of semester',
  RESIT: 'Resit',
  OTHER: 'Other',
};

export const REPORT_REASON_LABELS = {
  WRONG_DETAILS: 'The details are wrong',
  UNREADABLE: "It can't be read",
  NOT_A_PAST_QUESTION: "It isn't a past question paper",
  PERSONAL_DATA: "It shows someone's personal details",
  OFFENSIVE: 'It is offensive',
  OTHER: 'Something else',
};
