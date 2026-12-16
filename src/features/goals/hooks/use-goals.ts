import { useCallback, useEffect, useState } from "react";
import {
  addContribution,
  createGoal,
  deleteGoal,
  getGoalsByWorkspaceId,
  updateGoal,
} from "@/lib/db/repositories/goals.repo";
import { useDataChanged } from "@/shared/lib/data-events";
import { trackEvent } from "@/lib/analytics";
import type { Goal, GoalContribution } from "@/types";

export interface UseGoalsReturn {
  goals: Goal[];
  isLoading: boolean;
  addGoal: (goal: Omit<Goal, "id" | "contributions" | "createdAt" | "updatedAt">) => Promise<void>;
  editGoal: (goal: Goal) => Promise<void>;
  removeGoal: (id: string) => Promise<void>;
  contribute: (goalId: string, contribution: Omit<GoalContribution, "id">) => Promise<void>;
  reload: () => Promise<void>;
}

export function useGoals(workspaceId: string): UseGoalsReturn {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setIsLoading(true);
    try {
      setGoals(await getGoalsByWorkspaceId(workspaceId));
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- existing load-on-mount pattern
    reload();
  }, [reload]);

  useDataChanged(reload);

  const addGoal = useCallback(
    async (goal: Omit<Goal, "id" | "contributions" | "createdAt" | "updatedAt">) => {
      const now = new Date().toISOString();
      await createGoal({
        ...goal,
        id: crypto.randomUUID(),
        contributions: [],
        createdAt: now,
        updatedAt: now,
      });
      trackEvent("Goal created", { target_amount: goal.targetAmount, has_deadline: !!goal.deadline });
      await reload();
    },
    [reload]
  );

  const editGoal = useCallback(
    async (goal: Goal) => {
      await updateGoal(goal);
      trackEvent("Goal updated", { target_amount: goal.targetAmount, has_deadline: !!goal.deadline });
      await reload();
    },
    [reload]
  );

  const removeGoal = useCallback(
    async (id: string) => {
      const removed = goals.find((g) => g.id === id);
      await deleteGoal(id);
      // A savings goal and its contribution history are removed.
      trackEvent("Goal deleted", {
        target_amount: removed?.targetAmount ?? 0,
        contribution_count: removed?.contributions.length ?? 0,
      });
      await reload();
    },
    [goals, reload]
  );

  const contribute = useCallback(
    async (goalId: string, contribution: Omit<GoalContribution, "id">) => {
      await addContribution(goalId, { ...contribution, id: crypto.randomUUID() });
      // Money is recorded toward a savings goal.
      trackEvent("Contribution added", { amount: contribution.amount, has_note: !!contribution.note });
      await reload();
    },
    [reload]
  );

  return { goals, isLoading, addGoal, editGoal, removeGoal, contribute, reload };
}
