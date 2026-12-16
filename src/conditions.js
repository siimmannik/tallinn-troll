// The four kinds of weather and what they do to driving. `grip` is the hardest the
// tyres can push in any direction, m/s²; `pace` scales traffic and the timetable.
export const conditions={
 kuiv:{grip:7.8,pace:1,wet:0,snow:0,slush:0},
 vihm:{grip:5.1,pace:.92,wet:1,snow:0,slush:0},
 lumi:{grip:2.75,pace:.74,wet:.25,snow:1,slush:0},
 lorts:{grip:3.5,pace:.82,wet:.8,snow:.35,slush:1}
}
export const kinds=Object.keys(conditions)
