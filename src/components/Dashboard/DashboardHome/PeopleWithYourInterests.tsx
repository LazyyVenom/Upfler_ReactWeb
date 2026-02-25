import React from "react";

interface Person {
  name: string;
  username: string;
  interests: string[];
  avatarUrl: string;
  profileUrl: string;
}

const people: Person[] = [
  {
    name: "Alice",
    username: "Alice90",
    interests: ["React", "Fitness"],
    avatarUrl: "/sample.png",
    profileUrl: "https://example.com/users/alice",
  },
  {
    name: "Bob",
    username: "Bob21",
    interests: ["Writing", "Reading"],
    avatarUrl: "/sample.png",
    profileUrl: "https://example.com/users/bob",
  },
  {
    name: "Charlie",
    username: "Charlie52",
    interests: ["Coding", "Exercise"],
    avatarUrl: "/sample.png",
    profileUrl: "https://example.com/users/charlie",
  },
];

const PeopleWithYourInterests: React.FC = () => {
  return (
    <div className="w-full flex flex-col items-start p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 mb-4 transition-colors duration-200">
      <div className="text-lg text-zinc-800 dark:text-zinc-100 mb-2">
        People With Your Interests
      </div>
      <ul className="pl-2 text-zinc-700 dark:text-zinc-200 w-full">
        {people.map((person, idx) => (
          <li key={idx} className="mb-3 text-sm flex items-center gap-3">
            <img
              src={person.avatarUrl}
              alt={person.username + " avatar"}
              className="w-8 h-8 rounded-full object-cover border border-zinc-300 dark:border-zinc-600"
            />
            <a
              href={person.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="flex flex-col gap-0">
                <div>{person.name}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">{person.username}</div>
              </div>
            </a>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 ml-2">
              ({person.interests.join(", ")})
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PeopleWithYourInterests;
