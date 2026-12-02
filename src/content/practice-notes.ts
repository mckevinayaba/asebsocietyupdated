// Short statements of how ASEB Society sees the work, placed beside the argument they support.
// They are the Society's own positions, written in its own voice. Browser safe.
export const practiceNotes = {
  systems: "Funding founders without strengthening the conditions around them rarely lasts. Support works when it is designed for the place where entrepreneurs actually operate: its markets, its institutions and the relationships between them.",
  measurement: "Good measurement starts from a clear baseline in the ecosystem being measured, stays close to the conditions entrepreneurs actually face there, and is updated as those conditions change. One method does not fit every ecosystem.",
  knowledge: "Most of what the field knows lives in people's heads and in reports that nobody reads twice. The Playbook exists so that knowledge is written down, tested by practitioners and kept for the next person who needs it.",
  convening: "Entrepreneurs and the people who support them are best understood in person, in the places where they work. That is why the Society convenes, and why it listens before it designs.",
} as const;

export type PracticeNoteId = keyof typeof practiceNotes;
