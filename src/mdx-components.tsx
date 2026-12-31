import { isValidElement, type ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import Callout from "@/components/lesson/Callout";
import Quiz from "@/components/lesson/Quiz";
import LoadBalancerSim from "@/components/interactive/LoadBalancerSim";
import ScalingStory from "@/components/stories/ScalingStory";
import ScaleStory from "@/components/stories/ScaleStory";
import LatencyLadder from "@/components/interactive/LatencyLadder";
import EstimationCalculator from "@/components/interactive/EstimationCalculator";
import InterviewTimeline from "@/components/interactive/InterviewTimeline";
import NotesAppStory from "@/components/stories/NotesAppStory";
import Solution, { SolutionPart } from "@/components/lesson/Solution";
import EventualConsistencySim from "@/components/interactive/EventualConsistencySim";
import StrongConsistencySim from "@/components/interactive/StrongConsistencySim";
import LoadLatencyCurve from "@/components/interactive/LoadLatencyCurve";
import BatchSim from "@/components/interactive/BatchSim";
import {
  ArchitectureFigure,
  CashierFigure,
  HumanScaleFigure,
  PercentileFigure,
  RoundTripFigure,
  UnitStairsFigure,
} from "@/components/illustrations/LatencyFigures";
import CartSim from "@/components/interactive/CartSim";
import CapPartitionSim from "@/components/interactive/CapPartitionSim";
import {
  BusFleetFigure,
  CapExamplesFigure,
  CapTriangleFigure,
  OverloadFigure,
  ScaleCompareFigure,
  TypicalArchFigure,
} from "@/components/illustrations/ScalingFigures";
import EnvelopeCalculator from "@/components/interactive/EnvelopeCalculator";
import {
  DailyTrafficFigure,
  DayClockFigure,
  EnvelopeFigure,
  InstagramFlowFigure,
  NumbersToDesignFigure,
  ReadWriteBalanceFigure,
  StorageStairsFigure,
} from "@/components/illustrations/EstimationFigures";
import { IgConsistency, IgFunctional, IgNonFunctional } from "@/components/stories/InstagramAnswer";

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** "Capa 4 vs capa 7" → "capa-4-vs-capa-7": id de cada sección para el índice de la lección. */
function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Componentes disponibles en cualquier lección .mdx sin importarlos.
const components: MDXComponents = {
  Callout,
  Quiz,
  LoadBalancerSim,
  ScalingStory,
  ScaleStory,
  LatencyLadder,
  EstimationCalculator,
  InterviewTimeline,
  NotesAppStory,
  Solution,
  SolutionPart,
  IgFunctional,
  IgNonFunctional,
  IgConsistency,
  EventualConsistencySim,
  StrongConsistencySim,
  LoadLatencyCurve,
  BatchSim,
  RoundTripFigure,
  CashierFigure,
  ArchitectureFigure,
  PercentileFigure,
  UnitStairsFigure,
  HumanScaleFigure,
  CartSim,
  CapPartitionSim,
  OverloadFigure,
  ScaleCompareFigure,
  BusFleetFigure,
  TypicalArchFigure,
  CapTriangleFigure,
  CapExamplesFigure,
  EnvelopeCalculator,
  EnvelopeFigure,
  StorageStairsFigure,
  DayClockFigure,
  DailyTrafficFigure,
  InstagramFlowFigure,
  ReadWriteBalanceFigure,
  NumbersToDesignFigure,
  h2: ({ children, ...props }) => (
    <h2 id={slugify(textOf(children))} className="mt-16 mb-4 scroll-mt-24 font-display text-3xl font-bold tracking-tight text-balance" {...props}>
      {children}
    </h2>
  ),
  h3: (props) => <h3 className="mt-10 mb-3 font-display text-xl font-semibold" {...props} />,
  p: (props) => <p className="my-4 text-[17px] leading-8 text-ink/85" {...props} />,
  ul: (props) => <ul className="my-4 ml-6 list-disc space-y-2 text-[17px] leading-7 text-ink/85 marker:text-accent" {...props} />,
  ol: (props) => <ol className="my-4 ml-6 list-decimal space-y-2 text-[17px] leading-7 text-ink/85 marker:font-semibold marker:text-accent" {...props} />,
  strong: (props) => <strong className="font-semibold text-ink" {...props} />,
  a: ({ href = "", children, ...props }) => {
    // Los enlaces a otros sitios se abren en otra pestaña para no perder la lección.
    const external = /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        className="text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
        {external && (
          <>
            <span aria-hidden className="ml-0.5 inline-block text-[0.8em] no-underline">
              ↗
            </span>
            <span className="sr-only"> (se abre en otra pestaña)</span>
          </>
        )}
      </a>
    );
  },
  code: (props) => <code className="rounded-md border border-line bg-panel px-1.5 py-0.5 font-mono text-[0.85em]" {...props} />,
  table: (props) => (
    <div className="not-prose my-8 overflow-x-auto rounded-xl border border-line bg-panel">
      <table className="w-full text-left text-sm" {...props} />
    </div>
  ),
  th: (props) => <th className="border-b border-line px-4 py-3 font-semibold whitespace-nowrap" {...props} />,
  td: (props) => <td className="border-t border-line px-4 py-3 align-top text-ink/80" {...props} />,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
