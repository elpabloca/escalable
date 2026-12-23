import { Composition } from "remotion";
import { Servilleta, DURATION } from "./Servilleta";
import { Digital, DURATION_D } from "./Digital";
import { Simple, DURATION_S } from "./Simple";
import { Latencia, DURATION_L } from "./Latencia";
import { Tres, DURATION_T } from "./Tres";
import { Escalado, DURATION_E } from "./Escalado";
import { Explicado, DURATION_X } from "./Explicado";
import { PortadaEscalado } from "./PortadaEscalado";
export const Root = () => (
  <>
    <Composition id="Servilleta" component={Servilleta} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Digital" component={Digital} durationInFrames={DURATION_D} fps={30} width={1080} height={1920} />
    <Composition id="Simple" component={Simple} durationInFrames={DURATION_S} fps={30} width={1080} height={1920} />
    <Composition id="Latencia" component={Latencia} durationInFrames={DURATION_L} fps={30} width={1080} height={1920} />
    <Composition id="Tres" component={Tres} durationInFrames={DURATION_T} fps={30} width={1080} height={1920} />
    <Composition id="Escalado" component={Escalado} durationInFrames={DURATION_E} fps={30} width={1080} height={1920} />
    <Composition id="Explicado" component={Explicado} durationInFrames={DURATION_X} fps={30} width={1080} height={1920} />
    <Composition id="PortadaEscalado" component={PortadaEscalado} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
