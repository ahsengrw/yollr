export const API_BASE_URL = 'https://code.doctoraeldaflores.com/backend.php'; 

export const getWeeklyPhase = () => {
  const day = new Date().getDay(); 
  if (day === 1) return { id: 'reveal', name: 'Challenge Reveal', canSubmit: false, canVote: false, desc: 'New challenge announced!' };
  if (day === 2 || day === 3) return { id: 'submit', name: 'Submission Phase', canSubmit: true, canVote: false, desc: 'Capture & Submit' };
  if (day === 4 || day === 5) return { id: 'vote', name: 'Voting Phase', canSubmit: false, canVote: true, desc: 'Vote for the best' };
  if (day === 6) return { id: 'winner', name: 'Winner Announcement', canSubmit: false, canVote: false, desc: 'Crown the King/Queen' };
  return { id: 'cooldown', name: 'Cooldown', canSubmit: false, canVote: false, desc: 'Rest up for Monday' };
};