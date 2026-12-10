import type { MDXComponents } from "mdx/types";
import Callout from "@/components/lesson/Callout";
import Quiz from "@/components/lesson/Quiz";
import LoadBalancerSim from "@/components/interactive/LoadBalancerSim";

// Componentes disponibles en cualquier lección .mdx sin importarlos.
const components: MDXComponents = {
  Callout,
  Quiz,
  LoadBalancerSim,
  h2: (props) => <h2 className="mt-12 mb-4 scroll-mt-20 text-2xl font-bold tracking-tight" {...props} />,
  h3: (props) => <h3 className="mt-8 mb-3 text-lg font-semibold" {...props} />,
  p: (props) => <p className="my-4 leading-7 text-slate-700 dark:text-slate-300" {...props} />,
  ul: (props) => <ul className="my-4 ml-6 list-disc space-y-1.5 text-slate-700 dark:text-slate-300" {...props} />,
  ol: (props) => <ol className="my-4 ml-6 list-decimal space-y-1.5 text-slate-700 dark:text-slate-300" {...props} />,
  strong: (props) => <strong className="font-semibold text-slate-900 dark:text-white" {...props} />,
  a: (props) => <a className="text-sky-600 underline underline-offset-2 dark:text-sky-400" {...props} />,
  code: (props) => <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-slate-800" {...props} />,
  table: (props) => (
    <div className="my-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-left text-sm" {...props} />
    </div>
  ),
  th: (props) => <th className="bg-slate-50 px-4 py-2 font-semibold dark:bg-slate-900" {...props} />,
  td: (props) => <td className="border-t border-slate-200 px-4 py-2 align-top dark:border-slate-800" {...props} />,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
