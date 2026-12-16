import { Composition } from "remotion";
import { Servilleta, DURATION } from "./Servilleta";
import { Digital, DURATION_D } from "./Digital";
import { Simple, DURATION_S } from "./Simple";
export const Root = () => (
  <>
    <Composition id="Servilleta" component={Servilleta} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Digital" component={Digital} durationInFrames={DURATION_D} fps={30} width={1080} height={1920} />
    <Composition id="Simple" component={Simple} durationInFrames={DURATION_S} fps={30} width={1080} height={1920} />
  </>
);
