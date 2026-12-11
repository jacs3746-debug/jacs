import type { Listing } from "../listings";

export type Msg = { id: string; from: "me" | "them"; text: string; time: string };

export type Convo = {
  id: string;
  partner: string; // the agency
  about: string; // the listing the chat is about
  city: string;
  unread: number;
  messages: Msg[];
};

/* PLACEHOLDER DATA. Swap for your real conversations later; the page only needs a Convo[]. */
export function sampleConversations(listings: Listing[]): Convo[] {
  const seen = new Set<string>();
  const picks = listings.filter((l) => (seen.has(l.partner) ? false : (seen.add(l.partner), true))).slice(0, 4);
  const scripts: { unread: number; msgs: [Msg["from"], string, string][] }[] = [
    {
      unread: 2,
      msgs: [
        ["me", "Hello, is this still available for 20 December?", "Dec 10, 9:41 AM"],
        ["them", "Good morning! Yes, it is. How many days do you need it for?", "Dec 10, 10:02 AM"],
        ["me", "Three days, please.", "Dec 10, 10:05 AM"],
        ["them", "Great. I have held it for you for the next 24 hours.", "Dec 11, 8:15 AM"],
        ["them", "Let me know if you want me to confirm the booking.", "Dec 11, 8:16 AM"],
      ],
    },
    {
      unread: 0,
      msgs: [
        ["me", "Can I pay half now and half on arrival?", "Dec 9, 3:20 PM"],
        ["them", "Yes, that works. I will send the account details here.", "Dec 9, 4:05 PM"],
      ],
    },
    {
      unread: 0,
      msgs: [
        ["them", "Thank you for booking with us. Hope everything went well!", "Nov 3, 6:30 PM"],
        ["me", "It did, thank you.", "Nov 3, 7:12 PM"],
      ],
    },
    {
      unread: 1,
      msgs: [["them", "Hi, we have a new team available in your area this weekend.", "Dec 8, 11:00 AM"]],
    },
  ];
  return picks.map((l, i) => {
    const sc = scripts[i % scripts.length];
    return {
      id: `c${i + 1}`,
      partner: l.partner,
      about: l.title,
      city: l.city,
      unread: sc.unread,
      messages: sc.msgs.map(([from, text, time], j) => ({ id: `c${i + 1}-m${j + 1}`, from, text, time })),
    };
  });
}
