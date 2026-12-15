import { Composition } from "remotion";
import { Servilleta, DURATION } from "./Servilleta";
export const Root = () => (
  <Composition id="Servilleta" component={Servilleta} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
);
