import React from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";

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

const PeopleWithYourInterestsChild: React.FC = () => {
  return (
    <ul className="text-ui-text-secondary w-full">
      {people.map((person, idx) => (
        <li
          key={idx}
          className="mb-2 text-md flex justify-between border border-ui-border rounded-2xl px-3 py-2"
        >
          <a href={person.profileUrl} target="_blank" rel="noopener noreferrer">
            <div className="flex gap-2">
              <img
                src={person.avatarUrl}
                alt={person.username + " avatar"}
                className="w-10 h-10 rounded-full object-cover flex flex-row"
              />
              <div className="flex flex-col justify-start">
                <div>{person.name}</div>
                <div className="text-sm text-ui-text-muted">
                  @{person.username}
                </div>
              </div>
            </div>
          </a>
          <div className="flex items-center my-2 px-3 text-sm text-ui-text-inverse bg-ui-bold rounded-full">
            Follow
          </div>
        </li>
      ))}
    </ul>
  );
};

function PeopleWithYourInterests() {
  return (
    <RightSideWrapper
      children={<PeopleWithYourInterestsChild />}
      heading="Cool People"
    />
  );
}

export default PeopleWithYourInterests;
