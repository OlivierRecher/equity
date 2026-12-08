import type { ITaskRepository } from '../../domain/ports/ITaskRepository.js';
import { TaskNotFoundError } from '../../domain/errors/DomainError.js';

/**
 * Use Case: DeleteTask
 *
 * Any group member can delete any task of the group
 * (membership is enforced by the requireGroupMembership middleware).
 *
 * TaskBeneficiary rows are deleted automatically via Prisma onDelete: Cascade.
 * Balances will be recalculated on the next dashboard fetch.
 */
export class DeleteTask {
    constructor(private readonly taskRepository: ITaskRepository) {}

    async execute(input: { taskId: string; groupId: string }): Promise<void> {
        const { taskId, groupId } = input;

        // A task from another group is reported as missing
        const task = await this.taskRepository.findById(taskId);
        if (!task || task.groupId !== groupId) {
            throw new TaskNotFoundError(taskId);
        }

        await this.taskRepository.delete(taskId);
    }
}
