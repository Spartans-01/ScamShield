/** Three attacks for the Attack Replay, told twice: with nobody there, and with the guard. */
import type { IconName } from "./ui";

interface Moment {
  when: string;
  title: string;
  text: string;
  /** How many of the 120 people are reached by now. */
  reach: number;
}

export interface Attack {
  icon: IconName;
  name: string;
  moments: Moment[];
  /** The moment at which ScamShield steps in, and what happens there. */
  stop: { at: number; title: string; text: string };
  remember: string[];
}

export const PEOPLE = 120;

export const ATTACKS: Attack[] = [
  {
    icon: "mail",
    name: "A bill by email",
    moments: [
      {
        when: "Mon 09:12",
        title: "A bill arrives",
        text: "It carries the name of a supplier, and it must be paid before noon.",
        reach: 0,
      },
      {
        when: "Mon 09:13",
        title: "One click",
        text: "The link opens a page that looks just like the company login.",
        reach: 1,
      },
      {
        when: "Mon 09:14",
        title: "One password",
        text: "It is typed into the copy. Now somebody else has it too.",
        reach: 1,
      },
      {
        when: "Tue 02:40",
        title: "A quiet visitor",
        text: "The attacker reads the mailbox and writes to colleagues in your name.",
        reach: 14,
      },
      {
        when: "Thu 23:05",
        title: "Deeper inside",
        text: "One of them has the keys to the servers. Now the attacker has them as well.",
        reach: 52,
      },
      {
        when: "Fri 03:30",
        title: "Everything is locked",
        text: "Ransomware closes every file. In the morning, nobody can work.",
        reach: PEOPLE,
      },
    ],
    stop: {
      at: 1,
      title: "Stopped at the click",
      text: "The link waits. You see the address it really leads to, and go back to your inbox.",
    },
    remember: [
      "Hurry is the oldest trick. A real supplier can wait an hour.",
      "Read where a link leads before you follow it.",
      "Open the login page yourself, never from an email.",
    ],
  },
  {
    icon: "sparkle",
    name: "A question for AI",
    moments: [
      {
        when: "Tue 11:20",
        title: "A long day",
        text: "A customer needs an answer, and AI writes faster.",
        reach: 0,
      },
      {
        when: "Tue 11:21",
        title: "Copy and paste",
        text: "The whole ticket goes in. At the end of it stands a password that nobody noticed.",
        reach: 1,
      },
      {
        when: "Tue 11:22",
        title: "A great answer",
        text: "The work is done. The password stays behind in the chat history.",
        reach: 1,
      },
      {
        when: "3 weeks later",
        title: "The account is stolen",
        text: "Somebody gets into that AI account and reads the old chats.",
        reach: 1,
      },
      {
        when: "10 minutes later",
        title: "The password still works",
        text: "It opens the customer database, one page after the other.",
        reach: 64,
      },
      {
        when: "The next day",
        title: "Everything is for sale",
        text: "Names, addresses and bank accounts of all customers are out.",
        reach: PEOPLE,
      },
    ],
    stop: {
      at: 1,
      title: "Stopped at Send",
      text: "The password lights up. One click takes it out, and the question still works.",
    },
    remember: [
      "AI needs the question, not the customer.",
      "Passwords and keys never belong in a chat.",
      "Shared one by mistake? Change it at once, not tomorrow.",
    ],
  },
  {
    icon: "people",
    name: "A threat from inside",
    moments: [
      {
        when: "Wed 16:40",
        title: "A normal afternoon",
        text: "Somebody with a real login opens the customer list in the company system.",
        reach: 0,
      },
      {
        when: "Wed 16:41",
        title: "A copy for home",
        text: "120 bank accounts go into a message to a private address.",
        reach: 1,
      },
      {
        when: "Wed 16:42",
        title: "Out of the door",
        text: "The system sends it. Nobody ever told it not to.",
        reach: 1,
      },
      {
        when: "2 weeks later",
        title: "The calls begin",
        text: "Customers hear from a friendly voice that knows their bank account.",
        reach: 38,
      },
      {
        when: "3 weeks later",
        title: "Money is gone",
        text: "Some of them believed the voice.",
        reach: 76,
      },
      {
        when: "1 month later",
        title: "So is the trust",
        text: "The company has to write to every single customer.",
        reach: PEOPLE,
      },
    ],
    stop: {
      at: 1,
      title: "Stopped by the system itself",
      text: "The SDK works inside the company software. The message is held back, whoever sends it.",
    },
    remember: [
      "Take out only what the task really needs.",
      "A private mailbox is no place for company files.",
      "A check on the server works for everyone, with good or bad intent.",
    ],
  },
];
