import { EzoicAd } from "@ezoic/react-sdk";
import type { AdLocation } from "../../constants/ads";
import "./AdSlot.css";

interface AdSlotProps {
  location: AdLocation;
}

/** Ezoic ad placed by position name, so no placeholder ID from the dashboard is needed */
const AdSlot = ({ location }: AdSlotProps) => (
  // Ezoic sizes its own div: only this wrapper may be styled
  <div className="ad-slot">
    <EzoicAd location={location} />
  </div>
);

export default AdSlot;
