import type { Influence } from "../types";
import { influencesBR } from "../utils/translate";
import ambassador from "../assets/cards/ambassador.png";
import assassin from "../assets/cards/assassin.png";
import captain from "../assets/cards/captain.png";
import contessa from "../assets/cards/contessa.png";
import duke from "../assets/cards/duke.png";
import "./InfluenceCard.css";

const images: Record<Influence, string> = {
  duke,
  captain,
  assassin,
  contessa,
  ambassador,
};

interface InfluenceCardProps {
  influence: Influence;
  /** Shows the back of the card instead of the character. */
  hidden?: boolean;
  small?: boolean;
  onClick?: () => void;
}

/** Framed character card; it is a button when it has an onClick. */
export default function InfluenceCard({
  influence,
  hidden = false,
  small = false,
  onClick,
}: InfluenceCardProps) {
  const className = [
    "InfluenceCard",
    hidden ? "InfluenceCard--back" : `role-${influence}`,
    small && "InfluenceCard--small",
  ]
    .filter(Boolean)
    .join(" ");

  // The key restarts the turning animation when the card is flipped
  const content = (
    <span className="InfluenceCard-frame" key={hidden ? "back" : "front"}>
      <span className="InfluenceCard-art">
        {hidden ? (
          <span className="InfluenceCard-crest" aria-hidden="true">
            C
          </span>
        ) : (
          <img src={images[influence]} alt="" />
        )}
      </span>
      <span className="InfluenceCard-plate">
        {hidden ? "Clique para revelar" : influencesBR[influence]}
      </span>
    </span>
  );

  if (!onClick) return <div className={className}>{content}</div>;
  return (
    <button type="button" className={className} onClick={onClick}>
      {content}
    </button>
  );
}
