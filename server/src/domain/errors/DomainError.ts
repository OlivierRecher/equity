export class DomainError extends Error {
    constructor(message: string) {
        super(message);
        this.name = this.constructor.name;
    }
}

export class TaskValueInvalidError extends DomainError {
    constructor(value: number) {
        super(`Task value must be non-negative, received: ${value}`);
    }
}

export class UserNotFoundError extends DomainError {
    constructor(userId: string) {
        super(`User not found: ${userId}`);
    }
}

export class EntityNotFoundError extends DomainError {
    constructor(entity: string, id: string) {
        super(`${entity} not found with id: ${id}`);
    }
}

/** The user is authenticated but not allowed to perform this action (→ 403). */
export class ForbiddenError extends DomainError {}

export class TaskNotFoundError extends EntityNotFoundError {
    constructor(taskId: string) {
        super('Task', taskId);
        this.message = 'Cette tâche n’existe plus. Elle a peut-être été supprimée par un autre membre.';
    }
}
