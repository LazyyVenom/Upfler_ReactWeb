import React from "react";
import RightSideWrapper from "../common/RightSideWrapper";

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
    <ul className="pl-2 text-ui-text-secondary w-full">
      {people.map((person, idx) => (
        <li key={idx} className="mb-3 text-sm flex items-center gap-3">
          <img
            src={person.avatarUrl}
            alt={person.username + " avatar"}
            className="w-8 h-8 rounded-full object-cover border border-ui-border-bold"
          />
          <a href={person.profileUrl} target="_blank" rel="noopener noreferrer">
            <div className="flex flex-col gap-0">
              <div>{person.name}</div>
              <div className="text-xs text-ui-text-muted">
                {person.username}
              </div>
            </div>
          </a>
          <span className="text-xs text-ui-text-muted ml-2">
            ({person.interests.join(", ")})
          </span>
        </li>
      ))}
    </ul>
  );
};

function PeopleWithYourInterests() {
  return (
    <RightSideWrapper
      children={<PeopleWithYourInterestsChild />}
      heading="People With Your Interests"
    />
  );
}

export default PeopleWithYourInterests;
