// A sample student week, in the same shape Google Calendar returns.
// Class names and times are made up.

const CLASSES = [
  [0, 'Marketing Strategy', '09:30', '11:00'], [0, 'Corporate Finance', '11:15', '12:45'], [0, 'Growth Lab', '14:30', '16:00'],
  [1, 'Consumer Behaviour', '10:00', '11:30'], [1, 'Business Analytics', '12:00', '13:30'], [1, 'Founder Talk', '15:00', '16:00'],
  [2, 'Corporate Finance', '09:30', '11:00'], [2, 'Negotiation', '11:30', '13:00'], [2, 'Team project', '14:00', '15:30'],
  [3, 'Marketing Strategy', '10:30', '12:00'], [3, 'Product Management', '13:15', '14:45'],
  [4, 'Business Analytics', '10:00', '11:30'], [4, 'Outclass visit', '12:00', '15:30'],
];

export function sampleEvents(week) {
  return [
    ...CLASSES.map(([i, summary, from, to]) => ({
      status: 'confirmed',
      summary,
      start: { dateTime: `${week[i].date}T${from}:00+05:30` },
      end: { dateTime: `${week[i].date}T${to}:00+05:30` },
    })),
    // Things a real calendar holds that should not block lunch.
    { status: 'confirmed', summary: 'Riya’s birthday', start: { date: week[1].date }, end: { date: week[2].date } },
    { status: 'confirmed', summary: 'Football (maybe)', transparency: 'transparent', start: { dateTime: `${week[3].date}T12:00:00+05:30` }, end: { dateTime: `${week[3].date}T13:00:00+05:30` } },
  ];
}
