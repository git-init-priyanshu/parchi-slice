export type Scenario = {
  id: string;
  title: string;
  transcript: string;
};

export const SCENARIOS: Scenario[] = [
  {
    id: "call-1-doctor-status",
    title: "Call 1: is the doctor in?",
    transcript: "Doctor sahab aa gaye kya?",
  },
  {
    id: "call-2-child-fever",
    title: "Call 2: child with fever",
    transcript: "Do saal ke bachche ko 102 bukhaar hai, abhi laun ya shaam ko?",
  },
  {
    id: "call-4-message-for-clinic",
    title: "Call 4: message for the clinic",
    transcript: "Sharma ji ka beta bol raha hoon, paanch minute mein aa raha hoon",
  },
  {
    id: "call-5-danger-mid-booking",
    title: "Call 5: danger sign mid-booking",
    transcript: "Shaam ko follow-up ke liye aana hai... subah se seene mein thoda dard hai",
  },
  {
    id: "mumbled",
    title: "Mumbled line",
    transcript: "haan wo... mmm... kal nahi wo... haan ji",
  },
];
