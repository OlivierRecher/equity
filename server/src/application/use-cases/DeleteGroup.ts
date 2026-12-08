import type { IGroupRepository } from '../../domain/ports/IGroupRepository.js';
import { ForbiddenError } from '../../domain/errors/DomainError.js';

export class DeleteGroup {
    constructor(private readonly groupRepository: IGroupRepository) {}

    async execute(input: { groupId: string; userId: string }): Promise<void> {
        const { groupId, userId } = input;

        const role = await this.groupRepository.getMemberRole(groupId, userId);
        if (role !== 'ADMIN') {
            throw new ForbiddenError('Seul un administrateur peut supprimer l’espace.');
        }

        await this.groupRepository.delete(groupId);
    }
}
