/** Material for /drill/speak. All sentences and prompts are written for this site. */
export const DICTATION: { d: 1 | 2; text: string }[] = [
  { d: 1, text: "The meeting has moved to the small room on the third floor." },
  { d: 1, text: "Please send me the final numbers before you leave today." },
  { d: 1, text: "Most of the guests had already gone home when the train arrived." },
  { d: 1, text: "She has worked at the same bank for almost eleven years." },
  { d: 1, text: "We need two more chairs and a table near the window." },
  { d: 1, text: "The shop opens at nine and closes an hour later on Fridays." },
  { d: 2, text: "Although the report was late, the client was pleased with the level of detail." },
  { d: 2, text: "If the price of steel had not risen, the bridge would have been finished in March." },
  { d: 2, text: "The number of people who use the service has doubled since the fee was dropped." },
  { d: 2, text: "Neither the manager nor her assistants had been told about the change of plan." },
  { d: 2, text: "What surprised us most was how quickly the new team learned to work together." },
  { d: 2, text: "The results, which will be published next week, support an earlier study." },
];
export const TALKS: { prompt: string; hint: string }[] = [
  { prompt: "Describe a rule at your college that you would change, and say why.", hint: "Name the rule, one person it hurts, and what you would put in its place." },
  { prompt: "Is it better to be early and rough, or late and perfect?", hint: "Take one side. Name a case where the other side is right." },
  { prompt: "Explain to a ten-year-old what a bank does.", hint: "One picture that a child knows, such as a shared money box." },
  { prompt: "Should companies let people work from home on any day they like?", hint: "Think of a new employee and of an experienced one." },
  { prompt: "Talk about a skill that you learned outside the classroom.", hint: "How you started, what went wrong, what you can do now." },
  { prompt: "A friend wants to leave a safe job to open a café. What do you say?", hint: "Two questions you would ask first, and then your advice." },
  { prompt: "Which invention of the last fifty years could we do without?", hint: "Say what we would use in its place." },
  { prompt: "Is it fair that some students get extra time in exams?", hint: "Say what an exam should measure." },
];
export const TALK_RUBRIC = ["My first sentence answered the question.", "I gave two reasons.", "Each reason had an example.", "I came back to my answer at the end.", "I used most of the minute and wasn't cut off.", "There were no pauses longer than about three seconds."];
export const ESSAYS: { prompt: string; plan: string[] }[] = [
  { prompt: "Should shops be allowed to refuse cash?", plan: ["Position: no, not shops that sell food and medicine.", "Reason 1: some people have no card or phone that works, such as many old people.", "Reason 2: when the network fails, nobody can buy anything.", "Against me: cash costs time and can be stolen. My answer: this is a small price for shops that everybody needs."] },
  { prompt: "Is failure useful?", plan: ["Position: only if somebody writes down why it happened.", "Reason 1: a team that notes its mistakes makes each one once.", "Reason 2: without a cause, people learn the wrong thing, for example never to try again.", "Against me: success teaches too. My answer: yes, but we seldom ask why something went well."] },
  { prompt: "Should university lectures be recorded for all students?", plan: ["Position: yes.", "Reason 1: students who are ill or have a job don't fall behind.", "Reason 2: a hard part can be heard again before the exam.", "Against me: fewer people come to class. My answer: then the hour in class must offer more than the recording, such as problems and questions."] },
  { prompt: "Does advertising help people or only companies?", plan: ["Position: it helps people when it tells them something new, and seldom otherwise.", "Reason 1: a new shop or a lower price is useful news.", "Reason 2: most adverts are for things that everybody already knows, and only move buyers from one brand to another.", "Against me: adverts pay for free news and videos. My answer: true, but we pay for them in the prices."] },
];
export const ESSAY_RUBRIC = ["The first paragraph takes a clear side.", "Two reasons, each in a paragraph of its own.", "Each reason has an example.", "One point against me, with my answer.", "150 to 200 words.", "I read it once more and checked verbs and articles."];
