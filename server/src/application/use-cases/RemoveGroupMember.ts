import type { IGroupRepository } from '../../domain/ports/IGroupRepository.js';
import { DomainError, ForbiddenError } from '../../domain/errors/DomainError.js';

export class RemoveGroupMember {
    constructor(private readonly groupRepository: IGroupRepository) {}

    async execute(input: { groupId: string; userId: string; targetUserId: string }): Promise<void> {
        const { groupId, userId, targetUserId } = input;

        const role = await this.groupRepository.getMemberRole(groupId, userId);
        if (role !== 'ADMIN') {
            throw new ForbiddenError('Seul un administrateur peut retirer un membre.');
        }

        if (userId === targetUserId) {
            throw new DomainError('Tu ne peux pas te retirer toi-même de l’espace.');
        }

        await this.groupRepository.removeMember(groupId, targetUserId);
    }
}
