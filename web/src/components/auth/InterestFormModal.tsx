import { useEffect, useMemo, useState } from "react";
import { Modal, ModalBody, ModalFooter, Spinner } from "flowbite-react";
import { HiArrowLeft, HiArrowRight, HiCheck, HiX } from "react-icons/hi";
import { useTaxonomy } from "../../api/hooks/useTaxonomyHooks";
import { useUpdateUserPreferences } from "../../api/hooks/useUserHooks";
import ErrorDisplay from "../common/ErrorDisplay";
import { Chip, StrengthBar } from "../ui/primitives";
import { cx, primaryBtn, secondaryBtn } from "../ui/styles";
import {
  QuizAnswers,
  TASTE_PICKS,
  buildPreferences,
  indexCategories,
  questionsFor,
} from "../preferences/tasteQuiz";
import { humanize } from "../preferences/labels";

interface InterestFormModalProps {
  show: boolean;
  onClose: () => void;
  /* How many interests the user has now. Saving replaces them, so we say so. */
  existingCount?: number;
}

type Step = "pick" | "ask" | "review";
const MIN_PICKS = 3;

export function InterestFormModal({
  show,
  onClose,
  existingCount = 0,
}: InterestFormModalProps) {
  const taxonomy = useTaxonomy();
  const save = useUpdateUserPreferences();

  const [step, setStep] = useState<Step>("pick");
  const [picked, setPicked] = useState<string[]>([]);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [dropped, setDropped] = useState<string[]>([]);

  const resetSave = save.reset;
  useEffect(() => {
    if (show) {
      setStep("pick");
      setPicked([]);
      setAnswers({});
      setDropped([]);
    } else {
      resetSave();
    }
  }, [show, resetSave]);

  const categories = useMemo(
    () => taxonomy.data?.categories || [],
    [taxonomy.data],
  );
  const index = useMemo(() => indexCategories(categories), [categories]);
  const questions = useMemo(() => questionsFor(picked, index), [picked, index]);
  const result = useMemo(
    () => buildPreferences(picked, answers, categories),
    [picked, answers, categories],
  );
  const kept = result.filter((p) => !dropped.includes(p.category));
  const nameOf = (id: string) => index.get(id)?.name || id;

  const toggle = (id: string) =>
    setPicked((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
    );

  const answer = (qid: string, value: string, multi: boolean) =>
    setAnswers((cur) => {
      const now = cur[qid] || [];
      const next = multi
        ? now.includes(value)
          ? now.filter((v) => v !== value)
          : [...now, value]
        : now[0] === value
          ? []
          : [value];
      return { ...cur, [qid]: next };
    });

  const handleSave = async () => {
    try {
      await save.mutateAsync({ preferences: kept });
      onClose();
    } catch {
      // The error shows in the footer; keep the modal open so nothing is lost.
    }
  };

  const stepNo = step === "pick" ? 1 : step === "ask" ? 2 : 3;
  const titles: Record<Step, string> = {
    pick: "Tap the things you'd actually buy",
    ask: "A few quick questions",
    review: "Here's what we picked up",
  };
  const subtitles: Record<Step, string> = {
    pick: `Pick at least ${MIN_PICKS}. Go with your gut, you can change all of this later.`,
    ask: "Answer the ones that matter to you and skip the rest.",
    review:
      "This is what stores you approve will see. Remove anything that doesn't fit.",
  };

  return (
    <Modal show={show} size="5xl" onClose={onClose} dismissible>
      <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-5 pt-5 pb-4 sm:px-6 dark:border-gray-700">
        <div>
          <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
            Your taste profile · Step {stepNo} of 3
          </p>
          <h2 className="font-display mt-1 text-xl font-semibold text-gray-900 sm:text-2xl dark:text-gray-50">
            {titles[step]}
          </h2>
          <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
            {subtitles[step]}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
        >
          <HiX className="h-5 w-5" />
        </button>
      </div>
      <div className="h-1 bg-gray-100 dark:bg-gray-700" aria-hidden>
        <div
          className="h-full bg-blue-600 transition-all duration-300 dark:bg-blue-400"
          style={{ width: `${(stepNo / 3) * 100}%` }}
        />
      </div>

      <ModalBody className="px-5 py-5 sm:px-6">
        {taxonomy.isLoading && (
          <div className="flex h-64 items-center justify-center">
            <Spinner size="xl" />
          </div>
        )}
        {taxonomy.error && (
          <ErrorDisplay
            title="Couldn't load the interest list"
            message={taxonomy.error.message}
            className=""
          />
        )}

        {taxonomy.data && step === "pick" && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {TASTE_PICKS.filter((p) => index.has(p.category)).map((p) => {
              const on = picked.includes(p.id);
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(p.id)}
                    className={cx(
                      "group relative block w-full overflow-hidden rounded-xl bg-gray-100 text-left ring-offset-2 transition focus-visible:ring-4 focus-visible:ring-blue-400 focus-visible:outline-none dark:bg-gray-900 dark:ring-offset-gray-800",
                      on
                        ? "ring-3 ring-blue-600 dark:ring-blue-400"
                        : "ring-1 ring-gray-200 hover:ring-gray-400 dark:ring-gray-700 dark:hover:ring-gray-500",
                    )}
                  >
                    <img
                      src={p.image}
                      alt=""
                      loading="lazy"
                      className={cx(
                        "aspect-[4/3] w-full object-cover transition duration-300",
                        on ? "scale-105" : "group-hover:scale-105",
                      )}
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-gray-950/90 via-gray-950/60 to-transparent px-3 pt-8 pb-2.5 text-sm font-semibold text-white">
                      {p.label}
                    </span>
                    <span
                      aria-hidden
                      className={cx(
                        "absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full border-2 transition",
                        on
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-white/90 bg-gray-950/30 text-transparent",
                      )}
                    >
                      <HiCheck className="h-4 w-4" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {taxonomy.data && step === "ask" && (
          <div className="space-y-7">
            {questions.map((q) => (
              <fieldset key={q.id}>
                <legend className="font-semibold text-gray-900 dark:text-gray-50">
                  {q.title}
                  {q.multi && (
                    <span className="ml-2 text-sm font-normal text-gray-600 dark:text-gray-400">
                      Pick any
                    </span>
                  )}
                </legend>
                <div
                  className="mt-3 flex flex-wrap gap-2"
                  role={q.multi ? "group" : "radiogroup"}
                >
                  {q.options.map((o) => (
                    <Chip
                      key={o.value}
                      role={q.multi ? "checkbox" : "radio"}
                      selected={(answers[q.id] || []).includes(o.value)}
                      onClick={() => answer(q.id, o.value, q.multi)}
                    >
                      {o.label}
                    </Chip>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        )}

        {taxonomy.data && step === "review" && (
          <div>
            {existingCount > 0 && (
              <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-900/30 dark:text-amber-100">
                Saving replaces the {existingCount} interest
                {existingCount === 1 ? "" : "s"} you have now.
              </p>
            )}
            <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 dark:divide-gray-700 dark:border-gray-700">
              {result.map((p) => {
                const off = dropped.includes(p.category);
                const attrs = Object.entries(
                  (p.attributes || {}) as Record<
                    string,
                    Record<string, number>
                  >,
                ).flatMap(([k, vals]) =>
                  Object.keys(vals).map((v) => humanize(k, v)),
                );
                return (
                  <li
                    key={p.category}
                    className={cx(
                      "flex items-center gap-4 px-4 py-3",
                      off && "opacity-50",
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <p
                          className={cx(
                            "font-semibold text-gray-900 dark:text-gray-50",
                            off && "line-through",
                          )}
                        >
                          {nameOf(p.category)}
                        </p>
                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                          {p.score >= 0.8
                            ? "Strong"
                            : p.score >= 0.6
                              ? "Clear"
                              : "Light"}
                        </span>
                      </div>
                      <StrengthBar value={p.score} className="mt-2" />
                      {attrs.length > 0 && (
                        <p className="mt-2 flex flex-wrap gap-1.5">
                          {attrs.map((a) => (
                            <span
                              key={a}
                              className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800 dark:bg-gray-700 dark:text-gray-100"
                            >
                              {a}
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDropped((d) =>
                          off
                            ? d.filter((x) => x !== p.category)
                            : [...d, p.category],
                        )
                      }
                      className="shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                    >
                      {off ? "Undo" : "Remove"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </ModalBody>

      <ModalFooter className="flex-wrap justify-between">
        <div className="text-sm text-gray-700 dark:text-gray-300">
          {save.error ? (
            <span className="font-medium text-red-700 dark:text-red-400">
              Couldn't save: {save.error.message}
            </span>
          ) : step === "pick" ? (
            <span>
              <strong className="text-gray-900 dark:text-gray-50">
                {picked.length}
              </strong>{" "}
              picked
              {picked.length < MIN_PICKS &&
                `, ${MIN_PICKS - picked.length} more to go`}
            </span>
          ) : step === "review" ? (
            <span>
              {kept.length} interest{kept.length === 1 ? "" : "s"} to save
            </span>
          ) : null}
        </div>
        <div className="flex gap-2">
          {step === "pick" ? (
            <button type="button" className={secondaryBtn} onClick={onClose}>
              Not now
            </button>
          ) : (
            <button
              type="button"
              className={secondaryBtn}
              onClick={() => setStep(step === "review" ? "ask" : "pick")}
              disabled={save.isPending}
            >
              <HiArrowLeft className="h-4 w-4" aria-hidden /> Back
            </button>
          )}
          {step === "pick" && (
            <button
              type="button"
              className={primaryBtn}
              disabled={picked.length < MIN_PICKS}
              onClick={() => setStep("ask")}
            >
              Next <HiArrowRight className="h-4 w-4" aria-hidden />
            </button>
          )}
          {step === "ask" && (
            <button
              type="button"
              className={primaryBtn}
              onClick={() => setStep("review")}
            >
              See my profile <HiArrowRight className="h-4 w-4" aria-hidden />
            </button>
          )}
          {step === "review" && (
            <button
              type="button"
              className={primaryBtn}
              disabled={kept.length === 0 || save.isPending}
              onClick={handleSave}
            >
              {save.isPending ? "Saving..." : "Save my interests"}
            </button>
          )}
        </div>
      </ModalFooter>
    </Modal>
  );
}
