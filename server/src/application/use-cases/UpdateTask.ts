import type { ITaskRepository } from '../../domain/ports/ITaskRepository.js';
import { DomainError, TaskNotFoundError } from '../../domain/errors/DomainError.js';

export interface UpdateTaskInputDTO {
    taskId: string;
    groupId: string;
    userId: string;
    catalogId?: string;
    value: number;
    beneficiaryIds: string[];
    doerIds?: string[];
}

/**
 * Use Case: UpdateTask
 *
 * Updates a task's value, catalogId, and beneficiaryIds.
 * Permission: any group member can edit any task of the group
 * (membership is enforced by the requireGroupMembership middleware).
 * Implementation: delete old task + create new one (atomically replaces beneficiaries).
 */
export class UpdateTask {
    constructor(
        private readonly taskRepository: ITaskRepository,
    ) {}

    async execute(input: UpdateTaskInputDTO): Promise<void> {
        const { taskId, groupId, catalogId, value, beneficiaryIds, doerIds } = input;

        // 1. Find the task (a task from another group is reported as missing)
        const task = await this.taskRepository.findById(taskId);
        if (!task || task.groupId !== groupId) {
            throw new TaskNotFoundError(taskId);
        }

        // 2. Validate
        if (beneficiaryIds.length === 0) {
            throw new DomainError('Choisis au moins une personne pour qui la tâche a été faite.');
        }
        if (value < 0) {
            throw new DomainError('La valeur d’une tâche ne peut pas être négative.');
        }

        // 3. Delete old task (cascade deletes beneficiaries)
        await this.taskRepository.delete(taskId);

        // 4. Create updated task (preserving original doers if not updated and creation date)
        const { Task } = await import('../../domain/entities/Task.js');
        const updatedTask = new Task({
            id: taskId,
            value,
            doerIds: doerIds ?? task.doerIds,
            groupId,
            catalogId,
            beneficiaryIds,
            createdAt: task.createdAt,
        });

        await this.taskRepository.save(updatedTask);
    }
}
