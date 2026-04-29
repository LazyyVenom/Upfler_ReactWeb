import type { ReactElement } from "react";
import { FaPeopleGroup } from "react-icons/fa6";

type FeatureItemType = {
  title: string;
  description: string;
  icon: ReactElement;
  img_url: string;
  place_left?: boolean;
};

function FeatureItem({
  title,
  description,
  icon,
  img_url,
  place_left,
}: FeatureItemType) {
  return (
    <div
      className={
        "flex items-center justify-evenly py-10 mx-10" +
        (place_left ? " flex-row-reverse" : "")
      }
    >
      <div className="flex flex-col items-center gap-1 px-10">
        {icon}
        <h1 className="text-2xl">{title}</h1>
        <p className="text-lg">{description}</p>
      </div>
      <img
        className="border"
        src={img_url}
        alt={title + " IMG"}
        width={720}
        height={540}
      />
    </div>
  );
}

function FeatureSection() {
  return (
    <div className="flex flex-col p-20 text-ui-text-inverse text-2xl min-w-full justify-center items-center">
      <h1 className="text-4xl font-semibold pb-10">
        Why Use Lore Of Ambition?
      </h1>
      <div className="flex flex-col">
        <FeatureItem
          title="Social Benifits"
          description="Ladle Aja"
          icon={<FaPeopleGroup size={100} />}
          img_url="/features_placeholder.jpeg"
        />
        <FeatureItem
          title="Healthy Competition"
          description="Compete Using Leaderboards"
          icon={<FaPeopleGroup size={100} />}
          img_url="/features_placeholder.jpeg"
          place_left
        />
      </div>
    </div>
  );
}

export default FeatureSection;
