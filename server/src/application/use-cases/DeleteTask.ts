import type { ITaskRepository } from '../../domain/ports/ITaskRepository.js';
import type { IGroupRepository } from '../../domain/ports/IGroupRepository.js';
import { ForbiddenError, TaskNotFoundError } from '../../domain/errors/DomainError.js';

/**
 * Use Case: DeleteTask
 *
 * Deletes a task if the requesting user is:
 *   - The task's doer (author), OR
 *   - An ADMIN of the group.
 *
 * TaskBeneficiary rows are deleted automatically via Prisma onDelete: Cascade.
 * Balances will be recalculated on the next dashboard fetch.
 */
export class DeleteTask {
    constructor(
        private readonly taskRepository: ITaskRepository,
        private readonly groupRepository: IGroupRepository,
    ) {}

    async execute(input: { taskId: string; groupId: string; userId: string }): Promise<void> {
        const { taskId, groupId, userId } = input;

        // 1. Find the task (a task from another group is reported as missing)
        const task = await this.taskRepository.findById(taskId);
        if (!task || task.groupId !== groupId) {
            throw new TaskNotFoundError(taskId);
        }

        // 2. Check permissions: doer OR admin
        const isDoer = task.doerIds.includes(userId);

        if (!isDoer) {
            const role = await this.groupRepository.getMemberRole(groupId, userId);
            if (role !== 'ADMIN') {
                throw new ForbiddenError(
                    'La suppression est réservée à la personne qui a fait cette tâche et aux administrateurs de l’espace. Tu peux en revanche la modifier.',
                );
            }
        }

        // 3. Delete (TaskBeneficiary cascade handled by Prisma)
        await this.taskRepository.delete(taskId);
    }
}
